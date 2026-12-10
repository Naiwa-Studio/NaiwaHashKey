#!/usr/bin/env node
import { constants as fsConstants, realpathSync } from "node:fs";
import { lstat, open, realpath } from "node:fs/promises";
import type { FileHandle } from "node:fs/promises";
import { basename, isAbsolute, relative, resolve, sep } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { inspectArchive as defaultInspectArchive } from "../core/archive.ts";
import { verifyCandidate as defaultVerifyCandidate } from "../core/crack/verify.ts";
import { iterateAttackCandidates, estimateAttackKeyspace, parseMask, estimateBruteForce } from "../core/crack/generators.ts";
import { estimatePatternKeyspace, iteratePatternCandidates } from "../core/crack/pattern.ts";
import { detectHashcat as defaultDetectHashcat, runHashcatJob as defaultRunHashcatJob } from "../core/crack/hashcatRunner.ts";
import type { HashcatRunHandle } from "../core/crack/hashcatRunner.ts";
import { normalizeRemoteEndpoint } from "../core/crack/remoteEngine.ts";
import { DEFAULT_SMART_CLUES_CONFIG, generateSmartClues } from "../core/smartClues.ts";
import { BUILTIN_WORDLISTS } from "../core/wordlist.ts";
import type {
  AttackSpec,
  ArchiveCrackTarget,
  RulePresetId,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  PatternAttackConfig,
  PatternSegment,
  SmartCluesConfig,
} from "../core/types.ts";

const PROTOCOL_VERSION = "2024-11-05";
const MAX_JOBS = 4;
const ENGINES = ["cpu", "gpu-local", "gpu-remote"] as const;
type Engine = (typeof ENGINES)[number];
const MAX_STORED_JOBS = 100;
const MAX_INLINE_CANDIDATES = 200_000;
const MAX_HISTORY = 100;
const MAX_ARCHIVE_BYTES = 2 * 1024 * 1024 * 1024;
const MAX_RPC_LINE_BYTES = 1024 * 1024;
const MAX_CANDIDATE_CHARS = 4096;

interface JsonRpcRequest { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: unknown }
interface Job {
  id: string;
  engine: Engine;
  status: "running" | "cancelling" | "found" | "exhausted" | "cancelled" | "error";
  skip: number;
  tried: number;
  total: number;
  startedAt: number;
  fileName: string;
  password?: string;
  errorMessage?: string;
  cancelRequested: boolean;
  finished: boolean;
  gpuHandle?: HashcatRunHandle;
  remoteJobId?: string;
}
interface HistoryEntry { jobId: string; fileName: string; engine: Engine; status: Job["status"]; tried: number; total: number; elapsedMs: number; password?: string }
export interface McpServerOptions {
  allowedRoot?: string;
  verifyCandidate?: typeof defaultVerifyCandidate;
  inspectArchive?: typeof defaultInspectArchive;
  hashcatBin?: string;
  remoteEndpoint?: string | null;
  remoteToken?: string | null;
  detectHashcat?: typeof defaultDetectHashcat;
  runHashcatJob?: typeof defaultRunHashcatJob;
  fetchFn?: typeof fetch;
}
interface McpServerContext {
  allowedRoot: string;
  verifyCandidate: typeof defaultVerifyCandidate;
  inspectArchive: typeof defaultInspectArchive;
  hashcatBin: string;
  remoteEndpoint: string | null;
  remoteToken: string | null;
  detectHashcat: typeof defaultDetectHashcat;
  runHashcatJob: typeof defaultRunHashcatJob;
  fetchFn: typeof fetch;
}

const jobs = new Map<string, Job>();
const history: HistoryEntry[] = [];
let nextJob = 1;

function rawErrorMessage(error: unknown): string { return error instanceof Error ? error.message : String(error); }
export function sanitizeMcpErrorMessage(message: string): string {
  return message
    .replaceAll(process.cwd(), "<工作目录>")
    .replace(/\\\\[^\s"'`()]+/g, "<路径>")
    .replace(/\b[A-Za-z]:[\\/][^\s"'`()]+/g, "<路径>")
    .replace(/(?<!https?:)(?<!https?:\/)\/[^\s"'`()]+/g, "<路径>");
}
function errorMessage(error: unknown): string { return sanitizeMcpErrorMessage(rawErrorMessage(error)); }
function isRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function asString(value: unknown): string | null { return typeof value === "string" && value ? value : null; }

class BoundedFileSlice {
  readonly type = "";
  private readonly handle: FileHandle;
  private readonly offset: number;
  readonly size: number;
  constructor(handle: FileHandle, offset: number, size: number) {
    this.handle = handle;
    this.offset = offset;
    this.size = size;
  }
  slice(start = 0, end = this.size): Blob {
    const from = start < 0 ? Math.max(this.size + start, 0) : Math.min(start, this.size);
    const to = end < 0 ? Math.max(this.size + end, from) : Math.min(end, this.size);
    return new BoundedFileSlice(this.handle, this.offset + from, Math.max(0, to - from)) as unknown as Blob;
  }
  async arrayBuffer(): Promise<ArrayBuffer> {
    const out = new Uint8Array(this.size);
    let done = 0;
    while (done < this.size) {
      const { bytesRead } = await this.handle.read(out, done, this.size - done, this.offset + done);
      if (bytesRead === 0) throw new Error("文件读取不完整。");
      done += bytesRead;
    }
    return out.buffer;
  }
  async bytes(): Promise<Uint8Array> { return new Uint8Array(await this.arrayBuffer()); }
  async text(): Promise<string> { return new TextDecoder().decode(await this.arrayBuffer()); }
  stream(): ReadableStream<Uint8Array> {
    const promise = this.arrayBuffer();
    return new ReadableStream({ async start(controller) { controller.enqueue(new Uint8Array(await promise)); controller.close(); } });
  }
}

function pathInside(root: string, candidate: string): boolean {
  const rel = relative(root, candidate);
  return rel === "" || (rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
}

interface OpenedArchiveFile {
  blob: Blob;
  close(): Promise<void>;
}

async function openArchiveFile(path: string, context: McpServerContext): Promise<OpenedArchiveFile> {
  if (!path || path.includes("\0")) throw new Error("file_path 无效。");
  const root = resolve(context.allowedRoot);
  const candidate = resolve(root, path);
  if (!pathInside(root, candidate)) throw new Error("file_path 超出允许的工作目录范围。");
  let handle: FileHandle | null = null;
  try {
    const realRoot = await realpath(root);
    const before = await lstat(candidate);
    if (before.isSymbolicLink() || !before.isFile()) throw new Error("file_path 必须指向普通文件，不允许符号链接、目录或设备文件。");
    const canonical = await realpath(candidate);
    if (!pathInside(realRoot, canonical)) throw new Error("file_path 超出允许的工作目录范围。");
    const noFollow = fsConstants.O_NOFOLLOW ?? 0;
    handle = await open(candidate, fsConstants.O_RDONLY | noFollow);
    const stat = await handle.stat();
    if (!stat.isFile()) throw new Error("file_path 必须指向普通文件，不允许符号链接、目录或设备文件。");
    if (stat.dev !== before.dev || stat.ino !== before.ino) throw new Error("file_path 在读取前发生了变化。");
    if (stat.size > MAX_ARCHIVE_BYTES) throw new Error("压缩包超过 2 GiB MCP 安全上限。");
    const openedHandle = handle;
    return {
      blob: new BoundedFileSlice(openedHandle, 0, stat.size) as unknown as Blob,
      close: async () => { await openedHandle.close(); },
    };
  } catch (error) {
    if (handle) await handle.close().catch(() => undefined);
    if (error instanceof Error && (error.message.includes("file_path") || error.message.includes("压缩包超过"))) throw error;
    throw new Error("无法读取 file_path 指定的普通文件。");
  }
}

async function inspectFileArchive(path: string, context: McpServerContext) {
  const opened = await openArchiveFile(path, context);
  try {
    return await context.inspectArchive(opened.blob, basename(path));
  } finally {
    await opened.close().catch(() => undefined);
  }
}

async function extractHash(args: unknown, context: McpServerContext): Promise<Record<string, unknown>> {
  if (!isRecord(args)) throw new Error("extract_hash 参数必须是对象。");
  const path = asString(args.file_path);
  if (!path) throw new Error("extract_hash 缺少有效的 file_path。");
  const inspection = await inspectFileArchive(path, context);
  return {
    archiveFormat: inspection.archiveFormat,
    entries: inspection.entries,
    directories: inspection.directories,
    encryptedEntries: inspection.encryptedEntries,
    encryption: inspection.primaryEncryptionLabel,
    crackable: inspection.crackable,
    unrecoverableReason: inspection.unrecoverableReason ?? null,
    hashcatMode: inspection.hash?.hashcatMode ?? null,
    hashcatExportable: inspection.hash?.hashcatExportable ?? false,
    hashString: inspection.hash?.hashString ?? null,
    targetEntryName: inspection.hash?.targetEntryName ?? null,
  };
}

function boundedStrings(value: unknown, field: string): string[] {
  if (!Array.isArray(value)) return [];
  if (value.length > MAX_INLINE_CANDIDATES) throw new Error(`${field} 超过 ${MAX_INLINE_CANDIDATES} 条上限。`);
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.length > MAX_CANDIDATE_CHARS) throw new Error(`${field} 包含无效或过长的候选字符串。`);
    out.push(item);
  }
  return out;
}

function maxAttempts(value: unknown): number | null {
  if (value === undefined) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) throw new Error("max_attempts 必须是正整数。");
  return Math.min(value, MAX_INLINE_CANDIDATES);
}

function skipOffset(value: unknown): number {
  if (value === undefined) return 0;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw new Error("skip 必须是非负整数。");
  return value;
}

const MAX_WORDLIST_FILE_BYTES = 32 * 1024 * 1024;

async function readLocalWordlistFile(filePath: string, context: McpServerContext): Promise<string[]> {
  const opened = await openArchiveFile(filePath, context);
  try {
    if (opened.blob.size > MAX_WORDLIST_FILE_BYTES) {
      throw new Error(`wordlist_path 文件超过 ${MAX_WORDLIST_FILE_BYTES / (1024 * 1024)} MiB 上限。`);
    }
    const text = await opened.blob.text();
    const out: string[] = [];
    for (const rawLine of text.split(/\r?\n/)) {
      if (!rawLine) continue;
      if (rawLine.length <= MAX_CANDIDATE_CHARS) {
        out.push(rawLine);
        if (out.length >= MAX_INLINE_CANDIDATES) break;
      }
    }
    return out;
  } finally {
    await opened.close().catch(() => undefined);
  }
}

interface AttackRequest {
  attack: AttackSpec;
  patternConfig?: PatternAttackConfig;
  cap: number | null;
  skip: number;
  engine: Engine;
}

function engineFromArgs(args: Record<string, unknown>): Engine {
  const raw = asString(args.engine) ?? "cpu";
  if (!ENGINES.includes(raw as Engine)) throw new Error(`不支持的 engine：${raw}，可选值为 ${ENGINES.join(", ")}。`);
  return raw as Engine;
}

function engineDeviceModeFromArgs(args: Record<string, unknown>): HashcatDeviceMode {
  const raw = asString(args.device_mode);
  if (raw === "gpu" || raw === "auto" || raw === "cpu") return raw;
  return "gpu";
}

function engineWorkloadProfileFromArgs(args: Record<string, unknown>): HashcatWorkloadProfile {
  const raw = args.workload_profile;
  if (raw === 1 || raw === 2 || raw === 3 || raw === 4) return raw;
  return 3;
}

function gpuLimitFromRequest(request: AttackRequest): number {
  if (request.cap !== null) return request.cap;
  const keyspace = request.patternConfig
    ? estimatePatternKeyspace(request.patternConfig)
    : estimateAttackKeyspace(request.attack);
  const remaining = keyspace > BigInt(request.skip) ? keyspace - BigInt(request.skip) : 0n;
  if (remaining <= BigInt(MAX_INLINE_CANDIDATES)) return Math.max(1, Number(remaining));
  throw new Error("gpu-local / gpu-remote 引擎的任务必须指定 max_attempts，或攻击的候选空间不超过上限。");
}

async function remoteRequest(context: McpServerContext, path: string, init: { method: string; body?: unknown }): Promise<Record<string, unknown>> {
  if (!context.remoteEndpoint) throw new Error("engine 为 gpu-remote 时必须配置 NAIWAHASHKEY_MCP_REMOTE_ENDPOINT 环境变量。");
  const normalized = normalizeRemoteEndpoint(context.remoteEndpoint);
  if (!normalized.ok) throw new Error(normalized.error);
  const base = normalized.url;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (context.remoteToken) headers.Authorization = `Bearer ${context.remoteToken}`;
  let httpResponse: Response;
  try {
    httpResponse = await context.fetchFn(`${base}${path}`, {
      method: init.method,
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch (error) {
    throw new Error(`无法连接远程节点：${rawErrorMessage(error)}`);
  }
  const text = await httpResponse.text();
  let parsed: unknown = {};
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("远程节点返回了无效的响应。");
    }
  }
  if (!httpResponse.ok) {
    const msg = isRecord(parsed) && typeof parsed.error === "string" ? parsed.error : `远程节点请求失败（HTTP ${httpResponse.status}）。`;
    throw new Error(msg);
  }
  return isRecord(parsed) ? parsed : {};
}

async function detectOneEngine(engine: Engine, context: McpServerContext): Promise<Record<string, unknown>> {
  if (engine === "cpu") return { available: true };
  if (engine === "gpu-local") {
    try {
      const detection = await context.detectHashcat(context.hashcatBin);
      return { available: detection.available, version: detection.version, gpuAvailable: detection.gpuAvailable, devices: detection.devices };
    } catch (error) {
      return { available: false, errorMessage: errorMessage(error) };
    }
  }
  if (!context.remoteEndpoint) return { available: false, errorMessage: "未配置 NAIWAHASHKEY_MCP_REMOTE_ENDPOINT。" };
  try {
    const health = await remoteRequest(context, "/api/health", { method: "GET" });
    return {
      available: Boolean(health.hashcatAvailable),
      version: typeof health.hashcatVersion === "string" ? health.hashcatVersion : null,
      gpuAvailable: Boolean(health.gpuAvailable),
      devices: Array.isArray(health.devices) ? health.devices : [],
    };
  } catch (error) {
    return { available: false, errorMessage: errorMessage(error) };
  }
}

async function detectEngine(args: unknown, context: McpServerContext): Promise<Record<string, unknown>> {
  const requested = isRecord(args) && args.engine !== undefined ? engineFromArgs(args) : null;
  if (requested) return { [requested]: await detectOneEngine(requested, context) };
  const [gpuLocal, gpuRemote] = await Promise.all([
    detectOneEngine("gpu-local", context),
    detectOneEngine("gpu-remote", context),
  ]);
  return { cpu: { available: true }, "gpu-local": gpuLocal, "gpu-remote": gpuRemote };
}

async function refreshRemoteJob(job: Job, context: McpServerContext): Promise<void> {
  if (!job.remoteJobId) return;
  try {
    const data = await remoteRequest(context, `/api/jobs/${encodeURIComponent(job.remoteJobId)}`, { method: "GET" });
    const status = asString(data.status);
    const progress = isRecord(data.progress) ? data.progress : null;
    if (progress) {
      if (typeof progress.tried === "number") job.tried = progress.tried;
      if (typeof progress.total === "number") job.total = progress.total;
    }
    const result = isRecord(data.result) ? data.result : null;
    if (result) {
      if (typeof result.tried === "number") job.tried = result.tried;
      if (typeof result.total === "number") job.total = result.total;
      if (typeof result.password === "string") job.password = result.password;
      if (typeof result.errorMessage === "string") job.errorMessage = result.errorMessage;
    }
    if (status === "found" || status === "exhausted" || status === "cancelled" || status === "error") {
      job.status = status;
      finishJob(job);
    } else if (status === "running" || status === "paused") {
      job.status = "running";
    }
  } catch (error) {
    job.errorMessage = errorMessage(error);
  }
}

async function attackFromArgs(args: Record<string, unknown>, context: McpServerContext): Promise<AttackRequest> {
  const mode = asString(args.attack_mode) ?? (args.segments || args.patterns ? "pattern" : args.clues ? "clues" : "dictionary");
  const cap = maxAttempts(args.max_attempts);
  const skip = skipOffset(args.skip);
  const engine = engineFromArgs(args);

  if (mode === "pattern") {
    const rawSegments = Array.isArray(args.segments) ? (args.segments as PatternSegment[]) : undefined;
    const rawPatterns = Array.isArray(args.patterns)
      ? args.patterns.filter((p): p is string => typeof p === "string" && p.trim().length > 0)
      : undefined;
    const patternConfig: PatternAttackConfig = {
      ...(rawSegments && rawSegments.length > 0 ? { segments: rawSegments } : {}),
      ...(rawPatterns && rawPatterns.length > 0 ? { patterns: rawPatterns } : {}),
    };
    const keyspace = estimatePatternKeyspace(patternConfig);
    if (keyspace === 0n) throw new Error("pattern 模式没有生成任何候选密码。");
    if (engine !== "cpu") {
      const limit = cap ?? Math.min(Number(keyspace > BigInt(MAX_INLINE_CANDIDATES) ? MAX_INLINE_CANDIDATES : keyspace), MAX_INLINE_CANDIDATES);
      const candidates: string[] = [];
      for (const candidate of iteratePatternCandidates(patternConfig, BigInt(skip))) {
        candidates.push(candidate);
        if (candidates.length >= limit) break;
      }
      if (!candidates.length) throw new Error("skip 跳过范围超出了 pattern 候选总数。");
      return { attack: { mode: "dictionary", candidates }, cap, skip: 0, engine };
    }
    return { attack: { mode: "dictionary", candidates: [] }, patternConfig, cap, skip, engine };
  }

  if (mode === "clues") {
    const raw = isRecord(args.clues) ? args.clues : {};
    const strArr = (val: unknown): string[] =>
      Array.isArray(val) ? val.filter((x): x is string => typeof x === "string" && x.trim().length > 0) : [];
    const bool = (val: unknown, fallback: boolean): boolean => (typeof val === "boolean" ? val : fallback);
    const trailingRaw = typeof raw.trailingDigitsMax === "number" ? Math.max(0, Math.min(4, Math.floor(raw.trailingDigitsMax))) : 0;
    const cluesConfig: SmartCluesConfig = {
      words: strArr(raw.words),
      dates: strArr(raw.dates),
      numbers: strArr(raw.numbers),
      caseVariants: bool(raw.caseVariants, DEFAULT_SMART_CLUES_CONFIG.caseVariants),
      combineWithSeparators: bool(raw.combineWithSeparators, DEFAULT_SMART_CLUES_CONFIG.combineWithSeparators),
      commonSuffixes: bool(raw.commonSuffixes, DEFAULT_SMART_CLUES_CONFIG.commonSuffixes),
      trailingDigitsMax: trailingRaw as 0 | 1 | 2 | 3 | 4,
      advancedVariants: bool(raw.advancedVariants, DEFAULT_SMART_CLUES_CONFIG.advancedVariants),
    };
    const generated = generateSmartClues(cluesConfig, MAX_INLINE_CANDIDATES);
    let candidates = skip > 0 ? generated.candidates.slice(skip) : generated.candidates;
    if (cap !== null) candidates = candidates.slice(0, cap);
    if (!candidates.length) throw new Error("clues 智能联想未生成有效候选密码，请提供 words / dates / numbers。");
    return { attack: { mode: "dictionary", candidates }, cap, skip: 0, engine };
  }

  if (mode === "mask") {
    const mask = asString(args.mask);
    if (!mask || mask.length > 256) throw new Error("mask 攻击模式缺少有效 mask。");
    const custom1 = typeof args.custom1 === "string" ? args.custom1 : "";
    const custom2 = typeof args.custom2 === "string" ? args.custom2 : "";
    const custom3 = typeof args.custom3 === "string" ? args.custom3 : "";
    const custom4 = typeof args.custom4 === "string" ? args.custom4 : "";
    if (custom1.length > 1024 || custom2.length > 1024 || custom3.length > 1024 || custom4.length > 1024) throw new Error("mask 自定义字符集过长。");
    const parsed = parseMask({ mask, custom1, custom2, custom3, custom4 });
    if (parsed.error) throw new Error(parsed.error);
    return { attack: { mode, config: { mask, custom1, custom2, custom3, custom4 } }, cap, skip, engine };
  }
  if (mode === "bruteforce") {
    const raw = isRecord(args.bruteforce) ? args.bruteforce : {};
    const bool = (name: string, fallback: boolean) => typeof raw[name] === "boolean" ? raw[name] as boolean : fallback;
    const num = (name: string, fallback: number) => typeof raw[name] === "number" ? raw[name] as number : fallback;
    const config = { digits: bool("digits", true), lower: bool("lower", true), upper: bool("upper", false), symbols: bool("symbols", false), customChars: typeof raw.customChars === "string" ? raw.customChars : "", minLength: num("minLength", 1), maxLength: num("maxLength", 4) };
    const estimate = estimateBruteForce(config);
    if (estimate.error) throw new Error(estimate.error);
    return { attack: { mode, config }, cap, skip, engine };
  }
  if (mode === "rules") {
    const words = boundedStrings(args.candidates, "candidates");
    const wlPath = asString(args.wordlist_path);
    if (wlPath) words.push(...(await readLocalWordlistFile(wlPath, context)));
    const deduped = [...new Set(words)].slice(0, MAX_INLINE_CANDIDATES);
    if (!deduped.length) throw new Error("rules 攻击模式需要 candidates 或 wordlist_path 作为基础词。");
    const raw = isRecord(args.rules) ? args.rules : {};
    const presets = new Set(["capitalize","upper","lower","reverse","duplicate","appendDigits","appendYears","appendSymbols","leet"]);
    const enabled = Array.isArray(raw.enabledRules) ? raw.enabledRules.filter((x): x is RulePresetId => typeof x === "string" && presets.has(x as RulePresetId)) : [...presets] as RulePresetId[];
    if (!enabled.length) throw new Error("rules 攻击模式至少需要启用一条规则。");
    return { attack: { mode, baseWords: deduped, config: { enabledRules: enabled, includeOriginal: raw.includeOriginal !== false } }, cap, skip, engine };
  }
  if (mode !== "dictionary") throw new Error(`不支持的 attack_mode：${mode}`);
  let candidates: string[] = [];
  candidates.push(...boundedStrings(args.candidates, "candidates"));
  const wlPath = asString(args.wordlist_path);
  if (wlPath) {
    candidates.push(...(await readLocalWordlistFile(wlPath, context)));
  }
  if (Array.isArray(args.wordlist_ids)) {
    if (args.wordlist_ids.length > 32) throw new Error("wordlist_ids 数量过多。");
    for (const id of args.wordlist_ids) {
      const list = BUILTIN_WORDLISTS.find((item) => item.id === id);
      if (!list) throw new Error(`未知内置词表：${String(id)}`);
      candidates.push(...list.entries);
    }
  }
  candidates = [...new Set(candidates)];
  if (!candidates.length) throw new Error("dictionary 攻击模式需要 candidates、wordlist_ids 或 wordlist_path。");
  if (skip > 0) candidates = candidates.slice(skip);
  if (candidates.length > MAX_INLINE_CANDIDATES) candidates = candidates.slice(0, MAX_INLINE_CANDIDATES);
  if (cap !== null) candidates = candidates.slice(0, cap);
  if (!candidates.length) throw new Error("skip 跳过范围超出了词表长度。");
  return { attack: { mode, candidates }, cap, skip: 0, engine };
}

function pruneJobs(): void {
  const finished = [...jobs.values()].filter((job) => job.finished);
  let excess = jobs.size - MAX_STORED_JOBS;
  for (const job of finished) {
    if (excess <= 0) break;
    jobs.delete(job.id);
    excess -= 1;
  }
}

function finishJob(job: Job): void {
  if (job.finished) return;
  job.finished = true;
  const elapsedMs = Date.now() - job.startedAt;
  history.unshift({ jobId: job.id, fileName: job.fileName, engine: job.engine, status: job.status, tried: job.tried, total: job.total, elapsedMs, password: job.password });
  history.length = Math.min(history.length, MAX_HISTORY);
  pruneJobs();
}

function cancellationWon(job: Job): boolean {
  return job.cancelRequested || job.status === "cancelled";
}

async function runJob(
  job: Job,
  target: ArchiveCrackTarget,
  request: AttackRequest,
  verify: typeof defaultVerifyCandidate,
): Promise<void> {
  let sinceYield = 0;
  try {
    const iterator = request.patternConfig
      ? iteratePatternCandidates(request.patternConfig, BigInt(request.skip))
      : iterateAttackCandidates(request.attack, BigInt(request.skip));
    for (const candidate of iterator) {
      if (cancellationWon(job)) { job.status = "cancelled"; finishJob(job); return; }
      if (request.cap !== null && job.tried >= request.cap) { job.status = "exhausted"; finishJob(job); return; }
      const matched = await verify(target, candidate);
      if (cancellationWon(job)) { job.status = "cancelled"; finishJob(job); return; }
      if (matched) {
        job.tried += 1;
        job.password = candidate;
        job.status = "found";
        finishJob(job);
        return;
      }
      job.tried += 1;
      if (++sinceYield >= 32) {
        sinceYield = 0;
        await new Promise<void>((resolvePromise) => setImmediate(resolvePromise));
      }
    }
    job.status = "exhausted";
  } catch (error) {
    job.status = "error";
    job.errorMessage = errorMessage(error);
  }
  finishJob(job);
}

async function startCrack(args: unknown, context: McpServerContext): Promise<Record<string, unknown>> {
  if (!isRecord(args)) throw new Error("crack 参数必须是对象。");
  const active = [...jobs.values()].filter((job) => job.status === "running" || job.status === "cancelling").length;
  if (active >= MAX_JOBS) throw new Error(`MCP 并发任务数已达 ${MAX_JOBS} 上限。`);
  const path = asString(args.file_path);
  if (!path) throw new Error("crack 缺少有效的 file_path。");
  const request = await attackFromArgs(args, context);
  const requestedSkip = skipOffset(args.skip);
  const id = `mcp-job-${nextJob++}`;
  const job: Job = { id, engine: request.engine, status: "running", skip: requestedSkip, tried: 0, total: 0, startedAt: Date.now(), fileName: basename(path), cancelRequested: false, finished: false };
  jobs.set(id, job);
  try {
    const inspection = await inspectFileArchive(path, context);
    if (!inspection.crackable || !inspection.hash) throw new Error(inspection.unrecoverableReason ?? "该压缩包当前不可在本地碰撞。");

    if (request.engine === "cpu") {
      const keyspace = request.patternConfig
        ? estimatePatternKeyspace(request.patternConfig)
        : estimateAttackKeyspace(request.attack);
      const remaining = keyspace > BigInt(request.skip) ? keyspace - BigInt(request.skip) : 0n;
      const capped = request.cap === null ? remaining : remaining < BigInt(request.cap) ? remaining : BigInt(request.cap);
      job.total = capped > BigInt(Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : Number(capped);
      void runJob(job, inspection.hash.target, request, context.verifyCandidate);
      return { job_id: id, status: "running", total: job.total, skip: requestedSkip };
    }

    if (!inspection.hash.hashcatExportable || !inspection.hash.hashString) {
      throw new Error("该压缩包的哈希无法导出为 hashcat 格式，暂不支持 gpu-local/gpu-remote 引擎。");
    }
    const hashString = inspection.hash.hashString;
    const hashcatMode = inspection.hash.hashcatMode;
    const limit = gpuLimitFromRequest(request);
    const deviceMode = engineDeviceModeFromArgs(args);
    const workloadProfile = engineWorkloadProfileFromArgs(args);
    job.total = limit;

    if (request.engine === "gpu-local") {
      const detection = await context.detectHashcat(context.hashcatBin);
      if (!detection.available) throw new Error("本机未检测到可用的 hashcat 可执行文件，请检查 NAIWAHASHKEY_MCP_HASHCAT_BIN 或先安装 hashcat。");
      const handle = context.runHashcatJob({
        hashcatBin: context.hashcatBin,
        hashString,
        hashcatMode,
        attack: request.attack,
        deviceMode,
        workloadProfile,
        gpuAvailable: detection.gpuAvailable,
        detectedDevices: detection.devices,
        limit,
        skip: request.skip > 0 ? request.skip : undefined,
        onProgress: (progress) => {
          job.tried = progress.tried;
          if (progress.total) job.total = progress.total;
        },
      });
      job.gpuHandle = handle;
      void handle.result.then((result) => {
        job.tried = result.tried;
        if (result.total) job.total = result.total;
        job.status = result.status;
        if (result.status === "found") job.password = result.password;
        if (result.status === "error") job.errorMessage = result.errorMessage;
        finishJob(job);
      });
      return { job_id: id, status: "running", total: job.total, skip: requestedSkip };
    }

    const started = await remoteRequest(context, "/api/jobs", {
      method: "POST",
      body: {
        hashString,
        hashcatMode,
        attack: request.attack,
        deviceMode,
        workloadProfile,
        limit,
        ...(request.skip > 0 ? { skip: request.skip } : {}),
      },
    });
    const remoteJobId = asString(started.jobId);
    if (!remoteJobId) throw new Error("远程节点未返回有效的 jobId。");
    job.remoteJobId = remoteJobId;
    return { job_id: id, status: "running", total: job.total, skip: requestedSkip };
  } catch (error) {
    jobs.delete(id);
    throw error;
  }
}

async function jobResult(args: unknown, context: McpServerContext): Promise<Record<string, unknown>> {
  if (!isRecord(args)) throw new Error("参数必须是对象。");
  const id = asString(args.job_id);
  const job = id ? jobs.get(id) : undefined;
  if (!job) throw new Error("未找到指定 job_id。");
  if (job.engine === "gpu-remote" && job.remoteJobId && !job.finished) {
    await refreshRemoteJob(job, context);
  }
  const elapsedMs = Date.now() - job.startedAt;
  return {
    job_id: job.id, status: job.status, tried: job.tried, total: job.total,
    skip: job.skip,
    next_skip: job.skip + job.tried,
    speed: elapsedMs > 0 ? job.tried / elapsedMs * 1000 : 0,
    elapsedMs,
    ...(job.password !== undefined ? { password: job.password } : {}),
    ...(job.errorMessage ? { errorMessage: job.errorMessage } : {}),
  };
}

async function cancelJob(args: unknown, context: McpServerContext): Promise<Record<string, unknown>> {
  if (!isRecord(args)) throw new Error("cancel_job 参数必须是对象。");
  const id = asString(args.job_id);
  const job = id ? jobs.get(id) : undefined;
  if (!job) throw new Error("未找到指定 job_id。");
  if (!job.finished) {
    if (job.engine === "cpu") {
      if (job.status === "running") {
        job.cancelRequested = true;
        job.status = "cancelling";
      }
    } else if (job.engine === "gpu-local") {
      const handle = job.gpuHandle;
      handle?.cancel();
      if (handle) await handle.result;
    } else if (job.engine === "gpu-remote" && job.remoteJobId) {
      try {
        await remoteRequest(context, `/api/jobs/${encodeURIComponent(job.remoteJobId)}/cancel`, { method: "POST" });
      } catch (error) {
        job.errorMessage = errorMessage(error);
      }
      await refreshRemoteJob(job, context);
    }
  }
  return { job_id: id, status: job.status };
}

const crackProperties = {
  file_path: { type: "string", description: "Path to the local ZIP/RAR5/7z archive" },
  engine: { type: "string", enum: [...ENGINES], description: "Execution engine: cpu (default), gpu-local, or gpu-remote" },
  device_mode: { type: "string", enum: ["gpu", "auto", "cpu"] },
  workload_profile: { type: "integer", minimum: 1, maximum: 4 },
  attack_mode: {
    type: "string",
    enum: ["dictionary", "mask", "bruteforce", "rules", "pattern", "clues"],
    description:
      "Attack mode. Use 'pattern' for arbitrary flexible combinations (e.g. 'abd12' or 'abd@' with optional suffixes via segments/patterns), 'clues' for human memory fragments (words+birthdays+numbers), 'bruteforce' (1-16 chars), 'dictionary', 'mask', or 'rules'.",
  },
  candidates: { type: "array", items: { type: "string" }, maxItems: MAX_INLINE_CANDIDATES },
  wordlist_ids: { type: "array", items: { type: "string" }, maxItems: 32 },
  wordlist_path: { type: "string", description: "Path to a local newline-separated .txt wordlist file inside allowedRoot" },
  segments: {
    type: "array",
    description:
      "Flexible Cartesian-product slots for attack_mode='pattern'. Each item can be: string literal ('abd'), string[] choices (['12','@','']), {literal, optional}, {choices, optional}, {mask:'?d?d', optional}, {range:[1990,2026], pad:4, optional}, or {chars:'0123456789', minLength:0, maxLength:3}.",
  },
  patterns: {
    type: "array",
    items: { type: "string" },
    description:
      "Inline brace/mask expressions for attack_mode='pattern', e.g. ['{abd,Abd,ABD}{12,@,}{,?d?d}', 'abc[0-9][0-9]']. Empty branch inside {} makes it optional.",
  },
  clues: {
    type: "object",
    description: "Smart memory-clue expansion for attack_mode='clues' (auto-expands birthdays, phones, separators, suffixes, and optional unknown trailing digits).",
    properties: {
      words: { type: "array", items: { type: "string" } },
      dates: { type: "array", items: { type: "string" } },
      numbers: { type: "array", items: { type: "string" } },
      caseVariants: { type: "boolean" },
      combineWithSeparators: { type: "boolean" },
      commonSuffixes: { type: "boolean" },
      trailingDigitsMax: { type: "integer", minimum: 0, maximum: 4 },
      advancedVariants: { type: "boolean" },
    },
  },
  mask: { type: "string" },
  custom1: { type: "string" },
  custom2: { type: "string" },
  custom3: { type: "string" },
  custom4: { type: "string" },
  bruteforce: {
    type: "object",
    properties: {
      digits: { type: "boolean" }, lower: { type: "boolean" }, upper: { type: "boolean" }, symbols: { type: "boolean" },
      customChars: { type: "string" }, minLength: { type: "integer", minimum: 1, maximum: 16 }, maxLength: { type: "integer", minimum: 1, maximum: 16 },
    },
  },
  rules: {
    type: "object",
    properties: {
      enabledRules: { type: "array", items: { type: "string", enum: ["capitalize","upper","lower","reverse","duplicate","appendDigits","appendYears","appendSymbols","leet"] } },
      includeOriginal: { type: "boolean" },
    },
  },
  skip: { type: "integer", minimum: 0, description: "Resume offset: skip the first N candidates (pass previous job's next_skip to continue without repeating)." },
  max_attempts: { type: "integer", minimum: 1, maximum: MAX_INLINE_CANDIDATES },
};

const TOOLS = [
  { name: "extract_hash", description: "Inspect a local ZIP/RAR5/7z archive and extract its hashcat-compatible hash", inputSchema: { type: "object", properties: { file_path: { type: "string" } }, required: ["file_path"] } },
  { name: "crack", description: "Start a bounded archive password recovery job on CPU, local GPU (hashcat), or remote GPU. Supports arbitrary flexible patterns (segments/brace expressions like '{abd,Abd}{12,@,}'), smart memory clues (words/birthdays/numbers), 1-16 char bruteforce, dictionary/wordlist_path, mask, rules, and checkpoint resume via skip.", inputSchema: { type: "object", properties: crackProperties, required: ["file_path"] } },
  { name: "get_job", description: "Get recovery job status and result", inputSchema: { type: "object", properties: { job_id: { type: "string" } }, required: ["job_id"] } },
  { name: "cancel_job", description: "Cancel a running recovery job", inputSchema: { type: "object", properties: { job_id: { type: "string" } }, required: ["job_id"] } },
  { name: "list_history", description: "List recent MCP recovery history", inputSchema: { type: "object", properties: {} } },
  { name: "list_wordlists", description: "List built-in wordlists", inputSchema: { type: "object", properties: {} } },
  { name: "detect_engine", description: "Detect which crack engines (cpu / gpu-local / gpu-remote) are currently available", inputSchema: { type: "object", properties: { engine: { type: "string", enum: [...ENGINES] } } } },
];

async function callTool(name: string, args: unknown, context: McpServerContext): Promise<unknown> {
  switch (name) {
    case "extract_hash": return extractHash(args, context);
    case "crack": return startCrack(args, context);
    case "get_job": return jobResult(args, context);
    case "cancel_job": return cancelJob(args, context);
    case "list_history": return { history: history.map(({ password, ...record }) => record) };
    case "list_wordlists": return { wordlists: BUILTIN_WORDLISTS.map((list) => ({ id: list.id, name: list.name, count: list.count, description: list.description })) };
    case "detect_engine": return detectEngine(args, context);
    default: throw new Error(`未知 MCP 工具：${name}`);
  }
}

function response(id: string | number | null | undefined, result?: unknown, error?: { code: number; message: string }): Record<string, unknown> | null {
  if (id === undefined) return null;
  return error ? { jsonrpc: "2.0", id, error } : { jsonrpc: "2.0", id, result };
}

function validId(value: unknown): value is string | number | null {
  return value === null || typeof value === "string" || (typeof value === "number" && Number.isFinite(value));
}

function validateRequest(value: unknown): JsonRpcRequest | null {
  if (!isRecord(value)) return null;
  if (value.jsonrpc !== "2.0" || typeof value.method !== "string" || value.method.length === 0) return null;
  if ("id" in value && !validId(value.id)) return null;
  return { jsonrpc: "2.0", id: value.id as string | number | null | undefined, method: value.method, params: value.params };
}

async function handleJsonRpc(value: unknown, context: McpServerContext): Promise<Record<string, unknown> | null> {
  const request = validateRequest(value);
  if (!request) {
    const id = isRecord(value) && "id" in value && validId(value.id) ? value.id : null;
    return response(id, undefined, { code: -32600, message: "Invalid Request" });
  }
  try {
    switch (request.method) {
      case "initialize":
        return response(request.id, { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: { name: "naiwahashkey-mcp", version: "0.4.0" } });
      case "notifications/initialized": return null;
      case "ping": return response(request.id, {});
      case "tools/list": return response(request.id, { tools: TOOLS });
      case "tools/call": {
        if (!isRecord(request.params)) throw new Error("tools/call 缺少参数对象。");
        const name = asString(request.params.name);
        if (!name) throw new Error("tools/call 缺少工具名称。");
        const result = await callTool(name, request.params.arguments ?? {}, context);
        return response(request.id, { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result });
      }
      default: throw new Error(`不支持的 MCP 方法：${request.method}`);
    }
  } catch (error) {
    return response(request.id, undefined, { code: -32000, message: errorMessage(error) });
  }
}

export function createMcpServer(options: McpServerOptions = {}) {
  const context: McpServerContext = {
    allowedRoot: resolve(options.allowedRoot ?? process.env.NAIWAHASHKEY_MCP_ROOT ?? process.cwd()),
    verifyCandidate: options.verifyCandidate ?? defaultVerifyCandidate,
    inspectArchive: options.inspectArchive ?? defaultInspectArchive,
    hashcatBin: options.hashcatBin ?? process.env.NAIWAHASHKEY_MCP_HASHCAT_BIN ?? "hashcat",
    remoteEndpoint: options.remoteEndpoint ?? process.env.NAIWAHASHKEY_MCP_REMOTE_ENDPOINT ?? null,
    remoteToken: options.remoteToken ?? process.env.NAIWAHASHKEY_MCP_REMOTE_TOKEN ?? null,
    detectHashcat: options.detectHashcat ?? defaultDetectHashcat,
    runHashcatJob: options.runHashcatJob ?? defaultRunHashcatJob,
    fetchFn: options.fetchFn ?? fetch,
  };
  return { handle: (value: unknown) => handleJsonRpc(value, context) };
}

export async function runStdioServer(input = process.stdin, output = process.stdout): Promise<void> {
  const server = createMcpServer();
  let buffer = Buffer.alloc(0);
  let discarding = false;
  for await (const chunk of input) {
    buffer = Buffer.concat([buffer, Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)]);
    let newline: number;
    while ((newline = buffer.indexOf(0x0a)) >= 0) {
      const line = buffer.subarray(0, newline);
      buffer = buffer.subarray(newline + 1);
      const oversized = discarding || line.length > MAX_RPC_LINE_BYTES;
      discarding = false;
      if (line.length === 0 || (line.length === 1 && line[0] === 0x0d)) continue;
      if (oversized) {
        output.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "JSON-RPC request line exceeds 1 MiB" } })}\n`);
        continue;
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(line.toString("utf8"));
      } catch {
        output.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } })}\n`);
        continue;
      }
      const reply = await server.handle(parsed);
      if (reply) output.write(`${JSON.stringify(reply)}\n`);
    }
    if (buffer.length > MAX_RPC_LINE_BYTES) {
      output.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "JSON-RPC request line exceeds 1 MiB" } })}\n`);
      buffer = Buffer.alloc(0);
      discarding = true;
    }
  }
}

export function isDirectCliExecution(metaUrl: string, argv1: string | undefined): boolean {
  if (!argv1) return false;
  const modulePath = fileURLToPath(metaUrl);
  try {
    return realpathSync(modulePath) === realpathSync(argv1);
  } catch {
    return resolve(modulePath) === resolve(argv1);
  }
}

if (isDirectCliExecution(import.meta.url, process.argv[1])) {
  runStdioServer().catch((error) => {
    console.error(errorMessage(error));
    process.exitCode = 1;
  });
}
