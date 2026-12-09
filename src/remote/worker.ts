import { execFile, spawn } from "node:child_process";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, openSync, closeSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type {
  AttackSpec,
  BruteForceConfig,
  CrackProgress,
  CrackResult,
  HashcatDeviceInfo,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  RemoteWorkerHealth,
  RulePresetId,
  RulesAttackConfig,
} from "../core/types.ts";

const WORKER_VERSION = "0.3.0";
const DEFAULT_HOST = "127.0.0.1";
const DEFAULT_PORT = 8787;
const DEFAULT_MAX_BODY_BYTES = 16 * 1024 * 1024;
const MAX_WORDLIST_BYTES = 64 * 1024 * 1024;
const MAX_MASK_LENGTH = 64;
const MAX_COMPLETED_JOBS = 16;

const RULE_ORDER: readonly RulePresetId[] = [
  "capitalize",
  "upper",
  "lower",
  "reverse",
  "duplicate",
  "appendDigits",
  "appendYears",
  "appendSymbols",
  "leet",
];

const VALID_JOB_ID = /^[A-Za-z0-9_-]{1,128}$/;

export interface HashcatDetection {
  available: boolean;
  version: string | null;
  devices: HashcatDeviceInfo[];
  gpuAvailable: boolean;
}

export interface RemoteWorkerServerOptions {
  host?: string;
  port?: number;
  token?: string;
  hashcatBin?: string;
  defaultDeviceMode?: HashcatDeviceMode;
  defaultWorkloadProfile?: HashcatWorkloadProfile;
  maxBodyBytes?: number;
  corsOrigin?: string;
  detectHashcatFn?: () => Promise<HashcatDetection>;
}

export interface RemoteWorkerHandle {
  server: http.Server;
  host: string;
  port: number;
  token: string;
  getAddress: () => { host: string; port: number; url: string };
  close: () => Promise<void>;
}

interface StartJobRequest {
  jobId?: string;
  hashString: string;
  hashcatMode: number;
  attack: AttackSpec;
  deviceMode?: HashcatDeviceMode;
  workloadProfile?: HashcatWorkloadProfile;
}

interface TrackedJob {
  jobId: string;
  status: "running" | "paused" | "found" | "exhausted" | "cancelled" | "error";
  progress: CrackProgress;
  result: CrackResult | null;
  child: ChildProcessWithoutNullStreams | null;
  tempDir: string | null;
  cancelled: boolean;
  listeners: Set<ServerResponse>;
}

export function generateWorkerToken(): string {
  return `nwk_${randomBytes(24).toString("hex")}`;
}

function sha256Digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyBearerToken(authHeader: string | undefined, expectedToken: string): boolean {
  if (!authHeader || !expectedToken) return false;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const provided = match[1].trim();
  if (!provided) return false;
  return timingSafeEqual(sha256Digest(provided), sha256Digest(expectedToken));
}

export function parseHashcatDevices(output: string): HashcatDeviceInfo[] {
  const devices: HashcatDeviceInfo[] = [];
  const seen = new Set<string>();
  const seenIds = new Set<number>();
  let sectionDefaultType: HashcatDeviceInfo["type"] | null = null;
  let currentId: number | null = null;
  let currentAliasId: number | null = null;
  let currentType: HashcatDeviceInfo["type"] | null = null;
  let currentName: string | null = null;

  const flush = () => {
    if (currentId !== null && currentName) {
      if (currentAliasId !== null && seenIds.has(currentAliasId)) {
        // OpenCL alias of an already-recorded CUDA/HIP/Metal GPU device.
      } else {
        const type = currentType ?? sectionDefaultType ?? inferDeviceType(currentName);
        const dedupeKey = `${currentId}:${type}:${currentName}`;
        if (!seen.has(dedupeKey)) {
          seen.add(dedupeKey);
          seenIds.add(currentId);
          devices.push({ id: currentId, name: currentName, type });
        }
      }
    }
    currentId = null;
    currentAliasId = null;
    currentType = null;
    currentName = null;
  };

  for (const rawLine of output.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }
    if (/^(?:CUDA|HIP|Metal)\s+Info:/i.test(line)) {
      flush();
      sectionDefaultType = "gpu";
      continue;
    }
    if (/^OpenCL\s+Info:/i.test(line)) {
      flush();
      sectionDefaultType = null;
      continue;
    }
    if (/^OpenCL\s+Platform\s+ID\b/i.test(line) || /^=+$/.test(line)) {
      flush();
      continue;
    }
    const idMatch = line.match(/^Backend Device ID #(\d+)/i) ?? line.match(/^Device #(\d+)/i);
    if (idMatch) {
      flush();
      currentId = Number.parseInt(idMatch[1], 10);
      const aliasMatch = line.match(/\(Alias:\s*#(\d+)\)/i);
      if (aliasMatch) currentAliasId = Number.parseInt(aliasMatch[1], 10);
      const inlineName = line.match(/^Device #\d+:\s*(.+)$/i);
      if (inlineName) currentName = inlineName[1].trim();
      continue;
    }
    if (currentId === null) continue;

    const typeMatch = line.match(/^Type\.+:\s*(.+)$/i);
    if (typeMatch) {
      const value = typeMatch[1].trim().toLowerCase();
      if (value.includes("gpu")) currentType = "gpu";
      else if (value.includes("cpu")) currentType = "cpu";
      else currentType = "other";
      continue;
    }

    const nameMatch = line.match(/^Name\.+:\s*(.+)$/i);
    if (nameMatch) {
      currentName = nameMatch[1].trim();
      continue;
    }
  }
  flush();
  return devices;
}

function inferDeviceType(name: string): HashcatDeviceInfo["type"] {
  const lower = name.toLowerCase();
  if (
    lower.includes("nvidia") ||
    lower.includes("geforce") ||
    lower.includes("rtx") ||
    lower.includes("gtx") ||
    lower.includes("tesla") ||
    lower.includes("quadro") ||
    lower.includes("a100") ||
    lower.includes("h100") ||
    lower.includes("h200") ||
    lower.includes("l40") ||
    lower.includes("v100") ||
    lower.includes("radeon") ||
    lower.includes("amd") ||
    lower.includes("arc") ||
    lower.includes("apple m") ||
    lower.includes("gpu")
  ) {
    return "gpu";
  }
  if (lower.includes("cpu") || lower.includes("xeon") || lower.includes("ryzen") || lower.includes("core(tm)")) {
    return "cpu";
  }
  return "other";
}

function execFileOutput(bin: string, args: string[], timeoutMs = 8000): Promise<{ ok: boolean; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    execFile(bin, args, { timeout: timeoutMs, maxBuffer: 2 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({
        ok: !error,
        stdout: typeof stdout === "string" ? stdout : String(stdout ?? ""),
        stderr: typeof stderr === "string" ? stderr : String(stderr ?? ""),
      });
    });
  });
}

export async function detectHashcat(hashcatBin = "hashcat"): Promise<HashcatDetection> {
  const ver = await execFileOutput(hashcatBin, ["--version"]);
  if (!ver.ok) {
    return { available: false, version: null, devices: [], gpuAvailable: false };
  }
  const versionLine = ver.stdout.trim().split(/\r?\n/)[0]?.trim() || null;
  const info = await execFileOutput(hashcatBin, ["-I"]);
  const combined = `${info.stdout}\n${info.stderr}`;
  const devices = parseHashcatDevices(combined);
  const gpuAvailable = devices.some((d) => d.type === "gpu");
  return {
    available: true,
    version: versionLine,
    devices,
    gpuAvailable,
  };
}

function hashcatAppendRule(suffix: string): string {
  return Array.from(suffix)
    .map((ch) => `$${ch}`)
    .join(" ");
}

export function hashcatRuleLines(config: RulesAttackConfig): string[] {
  if (!config || !Array.isArray(config.enabledRules)) {
    throw new Error("规则攻击缺少有效配置。");
  }
  for (const rule of config.enabledRules) {
    if (!RULE_ORDER.includes(rule)) {
      throw new Error(`不支持的规则预设：${String(rule)}`);
    }
  }
  const lines: string[] = [];
  if (config.includeOriginal) lines.push(":");
  for (const rule of RULE_ORDER) {
    if (!config.enabledRules.includes(rule)) continue;
    switch (rule) {
      case "capitalize": lines.push("c"); break;
      case "upper": lines.push("u"); break;
      case "lower": lines.push("l"); break;
      case "reverse": lines.push("r"); break;
      case "duplicate": lines.push("d"); break;
      case "appendDigits":
        for (const suffix of ["1", "123", "1234", "666", "888"]) lines.push(hashcatAppendRule(suffix));
        break;
      case "appendYears":
        for (const suffix of ["2020", "2021", "2022", "2023", "2024", "2025", "2026", "99", "00"]) {
          lines.push(hashcatAppendRule(suffix));
        }
        break;
      case "appendSymbols":
        for (const suffix of ["!", "@", "#", "?", "123!"]) lines.push(hashcatAppendRule(suffix));
        break;
      case "leet":
        lines.push("sa4 sA4 se3 sE3 si1 sI1 so0 sO0 ss5 sS5");
        break;
    }
  }
  if (lines.length === 0) {
    throw new Error("规则攻击至少需要启用一条规则或包含原词。");
  }
  return lines;
}

export function buildBruteMask(config: BruteForceConfig): { customCharset: string | null; mask: string } {
  if (
    !config ||
    !Number.isInteger(config.minLength) ||
    !Number.isInteger(config.maxLength) ||
    config.minLength < 1 ||
    config.maxLength > 8 ||
    config.minLength > config.maxLength
  ) {
    throw new Error("暴力枚举长度需满足 1 ≤ 最小长度 ≤ 最大长度 ≤ 8。");
  }
  const standard: Array<[boolean, string, string]> = [
    [Boolean(config.digits), "?d", "0123456789"],
    [Boolean(config.lower), "?l", "abcdefghijklmnopqrstuvwxyz"],
    [Boolean(config.upper), "?u", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
    [Boolean(config.symbols), "?s", " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~"],
  ];
  const selected = standard.filter(([enabled]) => enabled);
  const customChars = typeof config.customChars === "string" ? config.customChars : "";
  if (selected.length === 1 && customChars.length === 0) {
    return { customCharset: null, mask: selected[0][1].repeat(config.maxLength) };
  }
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const [, , chars] of selected) {
    for (const ch of Array.from(chars)) {
      if (!seen.has(ch)) {
        seen.add(ch);
        unique.push(ch);
      }
    }
  }
  for (const ch of Array.from(customChars)) {
    if (!seen.has(ch)) {
      seen.add(ch);
      unique.push(ch);
    }
  }
  if (unique.length === 0) {
    throw new Error("暴力枚举至少需要 1 个候选字符。");
  }
  const escaped = unique.map((ch) => (ch === "?" ? "??" : ch)).join("");
  return { customCharset: escaped, mask: "?1".repeat(config.maxLength) };
}

export interface BuildRemoteHashcatArgsOptions {
  hashFile: string;
  outFile: string;
  wordlistFile?: string;
  ruleFile?: string;
  hashcatMode: number;
  attack: AttackSpec;
  deviceMode: HashcatDeviceMode;
  workloadProfile: HashcatWorkloadProfile;
  gpuAvailable: boolean;
}

export function buildRemoteHashcatArgs(options: BuildRemoteHashcatArgsOptions): string[] {
  const {
    hashFile,
    outFile,
    wordlistFile,
    ruleFile,
    hashcatMode,
    attack,
    deviceMode,
    workloadProfile,
    gpuAvailable,
  } = options;

  if (!Number.isInteger(hashcatMode) || hashcatMode <= 0) {
    throw new Error("缺少有效的 Hashcat 模式编号。");
  }
  if (![1, 2, 3, 4].includes(workloadProfile)) {
    throw new Error("Hashcat 负载档位必须为 1 到 4。");
  }

  const args: string[] = [
    "-m", String(hashcatMode),
    "--status", "--status-json", "--quiet",
    "--potfile-disable",
    "--outfile", outFile,
    "--outfile-format", "2",
    "-w", String(workloadProfile),
  ];

  if (deviceMode === "gpu") {
    if (!gpuAvailable) {
      throw new Error("远程节点未检测到可用 GPU 设备。请在设置中切换为「自动回退 CPU」或检查显卡驱动 / OpenCL / CUDA。");
    }
    args.push("-D", "2");
  } else if (deviceMode === "auto") {
    if (gpuAvailable) {
      args.push("-D", "2");
    }
  } else if (deviceMode === "cpu") {
    args.push("-D", "1");
  } else {
    throw new Error(`不支持的设备模式：${String(deviceMode)}`);
  }

  switch (attack.mode) {
    case "dictionary":
      if (!wordlistFile) throw new Error("字典攻击缺少候选词表文件。");
      args.push("-a", "0", hashFile, wordlistFile);
      break;
    case "mask": {
      const mask = attack.config?.mask ?? "";
      const maskLen = Array.from(mask).length;
      if (maskLen === 0 || maskLen > MAX_MASK_LENGTH) {
        throw new Error(`掩码为空或超过 ${MAX_MASK_LENGTH} 字符上限。`);
      }
      args.push("-a", "3");
      if (attack.config.custom1) args.push("-1", attack.config.custom1);
      if (attack.config.custom2) args.push("-2", attack.config.custom2);
      args.push(hashFile, mask);
      break;
    }
    case "bruteforce": {
      const { customCharset, mask } = buildBruteMask(attack.config);
      args.push(
        "-a", "3",
        "--increment",
        `--increment-min=${attack.config.minLength}`,
        `--increment-max=${attack.config.maxLength}`,
      );
      if (customCharset !== null) args.push("-1", customCharset);
      args.push(hashFile, mask);
      break;
    }
    case "rules":
      if (!wordlistFile || !ruleFile) throw new Error("规则攻击缺少词表或规则文件。");
      args.push("-a", "0", "-r", ruleFile, hashFile, wordlistFile);
      break;
    default:
      throw new Error("不支持的攻击模式。");
  }

  return args;
}

function createPrivateTempDir(): string {
  const unique = `naiwahashkey-remote-${process.pid}-${Date.now()}-${randomBytes(4).toString("hex")}`;
  const dir = path.join(os.tmpdir(), unique);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  try {
    chmodSync(dir, 0o700);
  } catch {
    // Ignore on platforms where chmod is unsupported
  }
  return dir;
}

function writePrivateFile(filePath: string, content: string): void {
  const fd = openSync(filePath, "wx", 0o600);
  try {
    writeFileSync(fd, content, "utf8");
  } finally {
    closeSync(fd);
  }
  try {
    chmodSync(filePath, 0o600);
  } catch {
    // Ignore on platforms where chmod is unsupported
  }
}

function writeCandidateLines(filePath: string, candidates: string[]): void {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new Error("攻击模式没有生成任何候选密码。");
  }
  let totalBytes = 0;
  const chunks: string[] = [];
  for (const candidate of candidates) {
    if (typeof candidate !== "string") {
      throw new Error("候选密码列表包含无效条目。");
    }
    if (candidate.includes("\n") || candidate.includes("\r")) {
      throw new Error("候选密码包含换行符，无法安全写入 Hashcat 行式词表。");
    }
    totalBytes += Buffer.byteLength(candidate, "utf8") + 1;
    if (totalBytes > MAX_WORDLIST_BYTES) {
      throw new Error("词表体积超过远程算力端安全上限。");
    }
    chunks.push(candidate);
  }
  writePrivateFile(filePath, `${chunks.join("\n")}\n`);
}

function safeRemoveDir(dir: string | null): void {
  if (!dir) return;
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    // Best-effort cleanup
  }
}

function numberAt(value: unknown, index: number): number {
  if (!Array.isArray(value)) return 0;
  const item = value[index];
  if (typeof item === "number" && Number.isFinite(item)) return item;
  if (typeof item === "string") {
    const parsed = Number(item);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function summarizeStatusDevices(json: Record<string, unknown>, detectedDevices: HashcatDeviceInfo[]): string | undefined {
  const devices = Array.isArray(json.devices) ? json.devices : [];
  if (devices.length === 0) return undefined;
  const parts: string[] = [];
  for (const rawDev of devices) {
    if (!rawDev || typeof rawDev !== "object") continue;
    const dev = rawDev as Record<string, unknown>;
    const id = typeof dev.device_id === "number" ? dev.device_id : null;
    const matched = id !== null ? detectedDevices.find((d) => d.id === id) : undefined;
    const rawName = typeof dev.device_name === "string" && dev.device_name.trim()
      ? dev.device_name.trim()
      : matched?.name ?? (id !== null ? `Device #${id}` : "GPU");
    const temp = typeof dev.temp === "number" && dev.temp > 0 ? `${dev.temp}°C` : null;
    const util = typeof dev.util === "number" && dev.util >= 0 ? `${dev.util}%` : null;
    const metrics = [util, temp].filter(Boolean).join(" · ");
    parts.push(metrics ? `${rawName} (${metrics})` : rawName);
  }
  return parts.length > 0 ? parts.join(" | ") : undefined;
}

function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let received = 0;
    let settled = false;

    req.on("data", (chunk: Buffer) => {
      if (settled) return;
      received += chunk.length;
      if (received > maxBytes) {
        settled = true;
        reject(Object.assign(new Error("请求体超过大小限制。"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error("请求体不是合法的 JSON。"), { statusCode: 400 }));
      }
    });

    req.on("error", (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function writeSseEvent(res: ServerResponse, event: string, data: unknown): void {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function createRemoteWorkerServer(options: RemoteWorkerServerOptions = {}): Promise<RemoteWorkerHandle> {
  const host = options.host ?? DEFAULT_HOST;
  const port = options.port ?? DEFAULT_PORT;
  const token = options.token?.trim() || generateWorkerToken();
  const hashcatBin = options.hashcatBin ?? "hashcat";
  const defaultDeviceMode: HashcatDeviceMode = options.defaultDeviceMode ?? "gpu";
  const defaultWorkloadProfile: HashcatWorkloadProfile = options.defaultWorkloadProfile ?? 3;
  const maxBodyBytes = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;
  const corsOrigin = options.corsOrigin;
  const detectFn = options.detectHashcatFn ?? (() => detectHashcat(hashcatBin));

  const jobs = new Map<string, TrackedJob>();
  let activeJobId: string | null = null;
  let closing = false;

  function isDefaultAllowedOrigin(origin: string): boolean {
    if (origin === "tauri://localhost" || origin === "http://tauri.localhost" || origin === "https://tauri.localhost") {
      return true;
    }
    try {
      const parsed = new URL(origin);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
      return parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost" || parsed.hostname === "::1" || parsed.hostname === "[::1]";
    } catch {
      return false;
    }
  }

  function pruneOldJobs(): void {
    while (jobs.size > MAX_COMPLETED_JOBS) {
      let removed = false;
      for (const [id, job] of jobs) {
        if (id !== activeJobId && job.result !== null) {
          jobs.delete(id);
          removed = true;
          break;
        }
      }
      if (!removed) break;
    }
  }

  function applyCors(req: IncomingMessage, res: ServerResponse): void {
    const reqOrigin = typeof req.headers.origin === "string" ? req.headers.origin.trim() : "";
    let allowedOrigin: string | null = null;
    if (corsOrigin && corsOrigin !== "*") {
      allowedOrigin = reqOrigin === corsOrigin ? corsOrigin : null;
    } else if (reqOrigin && isDefaultAllowedOrigin(reqOrigin)) {
      allowedOrigin = reqOrigin;
    }
    if (allowedOrigin) {
      res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
      res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Max-Age", "600");
  }

  function sendJson(req: IncomingMessage, res: ServerResponse, statusCode: number, body: unknown): void {
    applyCors(req, res);
    res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
  }

  function finishJob(job: TrackedJob, result: CrackResult): void {
    if (job.result !== null) return;
    job.result = result;
    job.status = result.status;
    job.child = null;
    if (activeJobId === job.jobId) activeJobId = null;
    safeRemoveDir(job.tempDir);
    job.tempDir = null;
    const payload = { jobId: job.jobId, ...result };
    for (const client of job.listeners) {
      writeSseEvent(client, "complete", payload);
      if (!client.writableEnded) client.end();
    }
    job.listeners.clear();
    pruneOldJobs();
  }

  function cancelTrackedJob(job: TrackedJob): void {
    if (job.result !== null) return;
    job.cancelled = true;
    const child = job.child;
    job.child = null;
    if (child && !child.killed) {
      try {
        child.kill("SIGKILL");
      } catch {
        // Ignore
      }
    }
    const elapsedMs = job.progress.elapsedMs;
    const avgSpeed = elapsedMs > 0 ? (job.progress.tried / elapsedMs) * 1000 : 0;
    finishJob(job, {
      status: "cancelled",
      tried: job.progress.tried,
      total: job.progress.total,
      elapsedMs,
      avgSpeed,
    });
  }

  const server = http.createServer(async (req, res) => {
    const method = req.method ?? "GET";
    const parsedUrl = new URL(req.url ?? "/", `http://${req.headers.host || "localhost"}`);
    const pathname = parsedUrl.pathname;

    if (method === "OPTIONS") {
      applyCors(req, res);
      res.writeHead(204);
      res.end();
      return;
    }

    if (!pathname.startsWith("/api/")) {
      sendJson(req, res, 404, { error: "未找到对应接口。" });
      return;
    }

    if (!verifyBearerToken(req.headers.authorization, token)) {
      sendJson(req, res, 401, { error: "未授权：访问密钥无效或缺失。" });
      return;
    }

    try {
      if (method === "GET" && pathname === "/api/health") {
        const detection = await detectFn();
        const health: RemoteWorkerHealth = {
          ok: true,
          version: WORKER_VERSION,
          engine: "remote-hashcat",
          hashcatAvailable: detection.available,
          hashcatVersion: detection.version,
          gpuAvailable: detection.gpuAvailable,
          defaultDeviceMode,
          defaultWorkloadProfile,
          devices: detection.devices,
          activeJobId,
        };
        sendJson(req, res, 200, health);
        return;
      }

      if (method === "POST" && pathname === "/api/jobs") {
        const rawBody = await readJsonBody(req, maxBodyBytes);
        if (!rawBody || typeof rawBody !== "object") {
          sendJson(req, res, 400, { error: "请求体必须是 JSON 对象。" });
          return;
        }
        const body = rawBody as Partial<StartJobRequest>;
        const jobId = body.jobId?.trim() || `remote-${randomUUID()}`;
        if (!VALID_JOB_ID.test(jobId)) {
          sendJson(req, res, 400, { error: "jobId 格式无效。" });
          return;
        }
        if (
          typeof body.hashString !== "string" ||
          body.hashString.trim().length === 0 ||
          body.hashString.includes("\n") ||
          body.hashString.includes("\r")
        ) {
          sendJson(req, res, 400, { error: "hashString 必须为非空单行字符串。" });
          return;
        }
        if (typeof body.hashcatMode !== "number" || !Number.isInteger(body.hashcatMode) || body.hashcatMode <= 0) {
          sendJson(req, res, 400, { error: "hashcatMode 必须为正整数。" });
          return;
        }
        if (!body.attack || typeof body.attack !== "object" || typeof body.attack.mode !== "string") {
          sendJson(req, res, 400, { error: "缺少有效的 attack 配置。" });
          return;
        }

        const deviceMode: HashcatDeviceMode =
          body.deviceMode === "gpu" || body.deviceMode === "auto" || body.deviceMode === "cpu"
            ? body.deviceMode
            : defaultDeviceMode;
        const workloadProfile: HashcatWorkloadProfile =
          body.workloadProfile === 1 ||
          body.workloadProfile === 2 ||
          body.workloadProfile === 3 ||
          body.workloadProfile === 4
            ? body.workloadProfile
            : defaultWorkloadProfile;

        let clientDisconnected = false;
        res.once("close", () => {
          if (!res.writableEnded) clientDisconnected = true;
        });
        const detection = await detectFn();
        if (closing || clientDisconnected || res.destroyed || res.writableEnded) {
          return;
        }
        if (!detection.available) {
          sendJson(req, res, 503, { error: "远程节点未找到可用的 hashcat 可执行文件。" });
          return;
        }

        if (activeJobId) {
          const previous = jobs.get(activeJobId);
          if (previous) cancelTrackedJob(previous);
        }

        const tempDir = createPrivateTempDir();
        const hashFile = path.join(tempDir, "target.hash");
        const wordlistFile = path.join(tempDir, "candidates.txt");
        const ruleFile = path.join(tempDir, "naiwahashkey.rule");
        const outFile = path.join(tempDir, "recovered.txt");

        let args: string[];
        try {
          writePrivateFile(hashFile, `${body.hashString.trim()}\n`);
          if (body.attack.mode === "dictionary") {
            writeCandidateLines(wordlistFile, body.attack.candidates);
          } else if (body.attack.mode === "rules") {
            writeCandidateLines(wordlistFile, body.attack.baseWords);
            const rules = hashcatRuleLines(body.attack.config);
            writePrivateFile(ruleFile, `${rules.join("\n")}\n`);
          }
          args = buildRemoteHashcatArgs({
            hashFile,
            outFile,
            wordlistFile,
            ruleFile,
            hashcatMode: body.hashcatMode,
            attack: body.attack,
            deviceMode,
            workloadProfile,
            gpuAvailable: detection.gpuAvailable,
          });
        } catch (validationError) {
          safeRemoveDir(tempDir);
          const msg = validationError instanceof Error ? validationError.message : "任务参数无效。";
          sendJson(req, res, 400, { error: msg });
          return;
        }

        let child: ChildProcessWithoutNullStreams;
        try {
          child = spawn(hashcatBin, args, { stdio: ["pipe", "pipe", "pipe"] });
        } catch (spawnErr) {
          safeRemoveDir(tempDir);
          const msg = spawnErr instanceof Error ? spawnErr.message : "hashcat 启动失败。";
          sendJson(req, res, 500, { error: msg });
          return;
        }

        const job: TrackedJob = {
          jobId,
          status: "running",
          progress: { tried: 0, total: 0, speed: 0, elapsedMs: 0, etaSeconds: null },
          result: null,
          child,
          tempDir,
          cancelled: false,
          listeners: new Set(),
        };
        jobs.set(jobId, job);
        activeJobId = jobId;

        const startedAt = Date.now();
        let stdoutBuf = "";
        const stderrLines: string[] = [];

        child.stdout.on("data", (chunk: Buffer) => {
          stdoutBuf += chunk.toString("utf8");
          let newlineIdx = stdoutBuf.indexOf("\n");
          while (newlineIdx !== -1) {
            const line = stdoutBuf.slice(0, newlineIdx).trim();
            stdoutBuf = stdoutBuf.slice(newlineIdx + 1);
            newlineIdx = stdoutBuf.indexOf("\n");
            if (!line) continue;
            try {
              const json = JSON.parse(line) as Record<string, unknown>;
              const tried = numberAt(json.progress, 0);
              const total = numberAt(json.progress, 1);
              const speed = Array.isArray(json.devices)
                ? json.devices.reduce((sum: number, dev: unknown) => {
                    if (dev && typeof dev === "object" && typeof (dev as Record<string, unknown>).speed === "number") {
                      return sum + ((dev as Record<string, unknown>).speed as number);
                    }
                    return sum;
                  }, 0)
                : 0;
              const elapsedMs = Date.now() - startedAt;
              const etaSeconds = speed > 0 && total > tried ? Math.max(0, (total - tried) / speed) : null;
              const deviceSummary = summarizeStatusDevices(json, detection.devices);
              const progress: CrackProgress = {
                tried,
                total,
                speed,
                elapsedMs,
                etaSeconds,
                deviceSummary,
              };
              job.progress = progress;
              for (const client of job.listeners) {
                writeSseEvent(client, "progress", { jobId, ...progress });
              }
            } catch {
              // Ignore non-JSON status lines
            }
          }
        });

        child.stderr.on("data", (chunk: Buffer) => {
          for (const line of chunk.toString("utf8").split(/\r?\n/)) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            stderrLines.push(trimmed);
            if (stderrLines.length > 6) stderrLines.shift();
          }
        });

        child.on("error", (err) => {
          const elapsedMs = Date.now() - startedAt;
          finishJob(job, {
            status: "error",
            tried: job.progress.tried,
            total: job.progress.total,
            elapsedMs,
            avgSpeed: 0,
            errorMessage: `hashcat 进程启动失败：${err.message}`,
          });
        });

        child.on("close", (code, signal) => {
          if (job.result !== null) return;
          const elapsedMs = Date.now() - startedAt;
          let recoveredPassword: string | undefined;
          if (existsSync(outFile)) {
            try {
              const outText = readFileSync(outFile, "utf8");
              const firstLine = outText.split(/\r?\n/)[0];
              if (firstLine !== undefined && (firstLine.length > 0 || outText.includes("\n"))) {
                recoveredPassword = firstLine;
              }
            } catch {
              // Ignore read error
            }
          }
          const avgSpeed = elapsedMs > 0 ? (job.progress.tried / elapsedMs) * 1000 : 0;
          if (job.cancelled) {
            finishJob(job, {
              status: "cancelled",
              tried: job.progress.tried,
              total: job.progress.total,
              elapsedMs,
              avgSpeed,
            });
          } else if (recoveredPassword !== undefined) {
            finishJob(job, {
              status: "found",
              password: recoveredPassword,
              tried: Math.max(1, job.progress.tried),
              total: job.progress.total,
              elapsedMs,
              avgSpeed: elapsedMs > 0 ? (Math.max(1, job.progress.tried) / elapsedMs) * 1000 : 0,
            });
          } else if (code === 0 || code === 1) {
            finishJob(job, {
              status: "exhausted",
              tried: job.progress.tried,
              total: job.progress.total,
              elapsedMs,
              avgSpeed,
            });
          } else {
            const detail =
              stderrLines.length > 0
                ? stderrLines.join("；")
                : `hashcat 异常退出（code=${String(code)}, signal=${String(signal)}）。`;
            finishJob(job, {
              status: "error",
              tried: job.progress.tried,
              total: job.progress.total,
              elapsedMs,
              avgSpeed: 0,
              errorMessage: detail,
            });
          }
        });

        sendJson(req, res, 201, { jobId, status: "running", deviceMode, workloadProfile });
        return;
      }

      const jobMatch = pathname.match(/^\/api\/jobs\/([A-Za-z0-9_-]{1,128})(?:\/(events|pause|resume|cancel))?$/);
      if (jobMatch) {
        const [, jobId, action] = jobMatch;
        const job = jobs.get(jobId);
        if (!job) {
          sendJson(req, res, 404, { error: "未找到对应的远程任务。" });
          return;
        }

        if (method === "GET" && !action) {
          sendJson(req, res, 200, {
            jobId: job.jobId,
            status: job.status,
            progress: job.progress,
            result: job.result,
          });
          return;
        }

        if (method === "GET" && action === "events") {
          applyCors(req, res);
          res.writeHead(200, {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
            "X-Accel-Buffering": "no",
          });
          if (job.result !== null) {
            writeSseEvent(res, "complete", { jobId: job.jobId, ...job.result });
            res.end();
            return;
          }
          job.listeners.add(res);
          const keepalive = setInterval(() => {
            if (!res.writableEnded && !res.destroyed) {
              res.write(": keepalive\n\n");
            }
          }, 15_000);
          keepalive.unref();
          req.on("close", () => {
            clearInterval(keepalive);
            job.listeners.delete(res);
          });
          return;
        }

        if (method === "POST" && action === "pause") {
          if (job.result !== null || !job.child || job.child.stdin.destroyed) {
            sendJson(req, res, 409, { error: "任务已结束，无法暂停。" });
            return;
          }
          job.child.stdin.write("p");
          job.status = "paused";
          sendJson(req, res, 200, { ok: true, status: "paused" });
          return;
        }

        if (method === "POST" && action === "resume") {
          if (job.result !== null || !job.child || job.child.stdin.destroyed) {
            sendJson(req, res, 409, { error: "任务已结束，无法继续。" });
            return;
          }
          job.child.stdin.write("r");
          job.status = "running";
          sendJson(req, res, 200, { ok: true, status: "running" });
          return;
        }

        if (method === "POST" && action === "cancel") {
          cancelTrackedJob(job);
          sendJson(req, res, 200, { ok: true, status: "cancelled" });
          return;
        }
      }

      sendJson(req, res, 404, { error: "未找到对应接口。" });
    } catch (error) {
      const statusCode =
        typeof error === "object" && error !== null && "statusCode" in error && typeof (error as { statusCode?: unknown }).statusCode === "number"
          ? (error as { statusCode: number }).statusCode
          : 500;
      const message = error instanceof Error ? error.message : "远程算力服务内部错误。";
      if (!res.headersSent) {
        sendJson(req, res, statusCode, { error: message });
      }
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.off("error", reject);
      resolve();
    });
  });

  const addr = server.address();
  const boundPort = typeof addr === "object" && addr ? addr.port : port;
  const boundHost = typeof addr === "object" && addr ? addr.address : host;

  async function close(): Promise<void> {
    if (closing) return;
    closing = true;
    for (const job of jobs.values()) {
      if (job.result === null) {
        cancelTrackedJob(job);
      } else {
        safeRemoveDir(job.tempDir);
        job.tempDir = null;
      }
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }

  return {
    server,
    host: boundHost,
    port: boundPort,
    token,
    getAddress: () => ({
      host: boundHost,
      port: boundPort,
      url: `http://${boundHost === "::" || boundHost === "0.0.0.0" ? "127.0.0.1" : boundHost}:${boundPort}`,
    }),
    close,
  };
}

function parseCliArgs(argv: string[], env: NodeJS.ProcessEnv): RemoteWorkerServerOptions {
  const opts: RemoteWorkerServerOptions = {
    host: env.NAIWAHASHKEY_HOST || DEFAULT_HOST,
    port: env.NAIWAHASHKEY_PORT ? Number.parseInt(env.NAIWAHASHKEY_PORT, 10) : DEFAULT_PORT,
    token: env.NAIWAHASHKEY_TOKEN || undefined,
    hashcatBin: env.NAIWAHASHKEY_HASHCAT_BIN || "hashcat",
    corsOrigin: env.NAIWAHASHKEY_CORS_ORIGIN || undefined,
    defaultDeviceMode:
      env.NAIWAHASHKEY_DEVICE_MODE === "auto" || env.NAIWAHASHKEY_DEVICE_MODE === "cpu" || env.NAIWAHASHKEY_DEVICE_MODE === "gpu"
        ? env.NAIWAHASHKEY_DEVICE_MODE
        : "gpu",
    defaultWorkloadProfile:
      env.NAIWAHASHKEY_WORKLOAD && ["1", "2", "3", "4"].includes(env.NAIWAHASHKEY_WORKLOAD)
        ? (Number(env.NAIWAHASHKEY_WORKLOAD) as HashcatWorkloadProfile)
        : 3,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--host" && next) { opts.host = next; i += 1; }
    else if (arg === "--port" && next) { opts.port = Number.parseInt(next, 10); i += 1; }
    else if (arg === "--token" && next) { opts.token = next; i += 1; }
    else if (arg === "--hashcat-bin" && next) { opts.hashcatBin = next; i += 1; }
    else if (arg === "--cors-origin" && next) { opts.corsOrigin = next; i += 1; }
    else if (arg === "--device-mode" && (next === "gpu" || next === "auto" || next === "cpu")) {
      opts.defaultDeviceMode = next; i += 1;
    } else if (arg === "--workload" && next && ["1", "2", "3", "4"].includes(next)) {
      opts.defaultWorkloadProfile = Number(next) as HashcatWorkloadProfile; i += 1;
    }
  }
  return opts;
}

async function runCli(): Promise<void> {
  const opts = parseCliArgs(process.argv.slice(2), process.env);
  const detection = await detectHashcat(opts.hashcatBin);
  const handle = await createRemoteWorkerServer(opts);
  const addr = handle.getAddress();
  const modeLabel =
    opts.defaultDeviceMode === "gpu"
      ? `GPU 加速模式 (-D 2 -w ${opts.defaultWorkloadProfile ?? 3})`
      : opts.defaultDeviceMode === "cpu"
        ? `CPU 模式 (-D 1 -w ${opts.defaultWorkloadProfile ?? 3})`
        : `自动模式 (-w ${opts.defaultWorkloadProfile ?? 3})`;

  console.log("");
  console.log("============================================================");
  console.log("  NaiwaHashKey Remote GPU Worker 已启动 (v" + WORKER_VERSION + ")");
  console.log("============================================================");
  console.log(`  监听地址 : ${handle.host}:${handle.port}`);
  console.log(`  默认模式 : ${modeLabel}`);
  console.log(`  Hashcat  : ${detection.available ? detection.version ?? "已就绪" : "未检测到（请先安装 hashcat）"}`);
  if (detection.devices.length > 0) {
    console.log("  算力设备 :");
    for (const dev of detection.devices) {
      console.log(`    - #${dev.id} [${dev.type.toUpperCase()}] ${dev.name}`);
    }
  } else {
    console.log("  算力设备 : 未检测到 GPU 设备（如无显卡请加 --device-mode auto）");
  }
  console.log("------------------------------------------------------------");
  console.log("  请在本地 NaiwaHashKey「设置 → 远程 Linux GPU 节点」填入：");
  console.log(`  本地端口 : 127.0.0.1:${handle.port}`);
  console.log(`  访问密钥 : ${handle.token}`);
  console.log("------------------------------------------------------------");
  console.log("  本地 SSH 端口转发命令（在你的电脑终端执行）：");
  console.log(`  ssh -N -L ${handle.port}:127.0.0.1:${handle.port} <user>@<your-gpu-server>`);
  console.log("============================================================");
  console.log(`  健康检查 : ${addr.url}/api/health (需携带 Authorization: Bearer <token>)`);
  console.log("  按 Ctrl+C 停止服务并自动清理临时文件。");
  console.log("");

  const shutdown = async () => {
    await handle.close();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

const isDirectExecution = (() => {
  try {
    return process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();

if (isDirectExecution) {
  void runCli();
}
