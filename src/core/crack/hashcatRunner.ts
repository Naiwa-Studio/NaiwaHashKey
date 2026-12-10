import { execFile, spawn } from "node:child_process";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chmodSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import type {
  AttackSpec,
  BruteForceConfig,
  CrackProgress,
  CrackResult,
  HashcatDeviceInfo,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  RulePresetId,
  RulesAttackConfig,
} from "../types.ts";

const MAX_WORDLIST_BYTES = 64 * 1024 * 1024;
const MAX_MASK_LENGTH = 64;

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

export interface HashcatDetection {
  available: boolean;
  version: string | null;
  devices: HashcatDeviceInfo[];
  gpuAvailable: boolean;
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
    config.maxLength > 16 ||
    config.minLength > config.maxLength
  ) {
    throw new Error("暴力枚举长度需满足 1 ≤ 最小长度 ≤ 最大长度 ≤ 16。");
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
  /** Hard server-side cap on the number of candidates hashcat will try (`--limit`). */
  limit?: number;
  /** Skip the first N keyspace units (`--skip`) when resuming without a session file. */
  skip?: number;
  /** Optional persistent session identifier (`--session`). */
  sessionId?: string;
  /** Optional explicit restore file path (`--restore-file-path`). */
  restoreFilePath?: string;
  /** GPU temperature abort limit in °C (default 95; 0 = --hwmon-disable). */
  hwmonTempAbort?: number;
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
    limit,
    skip,
    sessionId,
    restoreFilePath,
    hwmonTempAbort,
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

  if (hwmonTempAbort === 0) {
    args.push("--hwmon-disable");
  } else if (typeof hwmonTempAbort === "number" && Number.isInteger(hwmonTempAbort) && hwmonTempAbort >= 60 && hwmonTempAbort <= 110) {
    args.push(`--hwmon-temp-abort=${hwmonTempAbort}`);
  }

  if (sessionId) {
    args.push("--session", sessionId);
  }
  if (restoreFilePath) {
    args.push("--restore-file-path", restoreFilePath);
  }

  if (skip !== undefined && skip > 0) {
    if (!Number.isInteger(skip) || skip < 0) {
      throw new Error("skip 必须为非负整数。");
    }
    args.push("--skip", String(skip));
  }

  if (limit !== undefined) {
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new Error("limit 必须为正整数。");
    }
    args.push("--limit", String(limit));
  }

  if (deviceMode === "gpu") {
    if (!gpuAvailable) {
      throw new Error("未检测到可用 GPU 设备。请在设置中切换为「自动回退 CPU」或检查显卡驱动 / OpenCL / CUDA。");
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
      if (attack.config.custom3) args.push("-3", attack.config.custom3);
      if (attack.config.custom4) args.push("-4", attack.config.custom4);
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
      throw new Error("词表体积超过安全上限。");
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

export function extractStatusDevices(
  json: Record<string, unknown>,
  detectedDevices: HashcatDeviceInfo[],
): Array<{ id: number; name: string; tempC: number | null; utilPercent: number | null }> {
  const devices = Array.isArray(json.devices) ? json.devices : [];
  const out: Array<{ id: number; name: string; tempC: number | null; utilPercent: number | null }> = [];
  for (const rawDev of devices) {
    if (!rawDev || typeof rawDev !== "object") continue;
    const dev = rawDev as Record<string, unknown>;
    const id = typeof dev.device_id === "number" ? dev.device_id : null;
    if (id === null) continue;
    const matched = detectedDevices.find((d) => d.id === id);
    const rawName = typeof dev.device_name === "string" && dev.device_name.trim() ? dev.device_name.trim() : matched?.name ?? `Device #${id}`;
    const tempC = typeof dev.temp === "number" && dev.temp > 0 ? dev.temp : null;
    const utilPercent = typeof dev.util === "number" && dev.util >= 0 ? dev.util : null;
    out.push({ id, name: rawName, tempC, utilPercent });
  }
  return out;
}

export function summarizeStatusDevices(json: Record<string, unknown>, detectedDevices: HashcatDeviceInfo[]): string | undefined {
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

export interface HashcatRunOptions {
  hashcatBin: string;
  hashString: string;
  hashcatMode: number;
  attack: AttackSpec;
  deviceMode: HashcatDeviceMode;
  workloadProfile: HashcatWorkloadProfile;
  gpuAvailable: boolean;
  detectedDevices: HashcatDeviceInfo[];
  /** Hard server-side cap on the number of candidates hashcat will try (`--limit`). */
  limit?: number;
  /** Skip the first N keyspace units (`--skip`) when resuming. */
  skip?: number;
  /** Persistent session ID for Hashcat native `--session` / `--restore` checkpointing. */
  sessionId?: string;
  /** When true and the session's `.restore` file exists, restore from it directly. */
  restoreSession?: boolean;
  /** GPU temperature abort limit in °C (default 95; 0 = --hwmon-disable). */
  hwmonTempAbort?: number;
  onProgress?: (progress: CrackProgress) => void;
}

export interface HashcatRunHandle {
  /** Resolves exactly once, whether the job finishes, fails, or is cancelled. */
  result: Promise<CrackResult>;
  /** Kills the hashcat process (if any) and settles `result` with status "cancelled". No-op once settled. */
  cancel: () => void;
  /** Sends the hashcat pause keystroke. Returns false if the job already settled. */
  pause: () => boolean;
  /** Sends the hashcat resume keystroke. Returns false if the job already settled. */
  resume: () => boolean;
}

/**
 * Runs a single hashcat job to completion: writes the hash/wordlist/rule files into a private
 * temp dir, spawns hashcat with `buildRemoteHashcatArgs`, parses `--status-json` progress lines,
 * and resolves with the final CrackResult. Shared by the remote worker HTTP server and (future)
 * MCP gpu-local/gpu-remote tools so the spawn/parse/cleanup logic only exists once.
 */
export function runHashcatJob(opts: HashcatRunOptions): HashcatRunHandle {
  const {
    hashcatBin,
    hashString,
    hashcatMode,
    attack,
    deviceMode,
    workloadProfile,
    gpuAvailable,
    detectedDevices,
    limit,
    skip,
    sessionId,
    restoreSession,
    hwmonTempAbort,
    onProgress,
  } = opts;

  if (typeof hashString !== "string" || hashString.trim().length === 0 || hashString.includes("\n") || hashString.includes("\r")) {
    throw new Error("hashString 必须为非空单行字符串。");
  }

  const validSessionId =
    typeof sessionId === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(sessionId) ? sessionId : undefined;
  let tempDir: string;
  if (validSessionId) {
    tempDir = path.join(os.tmpdir(), "naiwahashkey-sessions", validSessionId);
    mkdirSync(tempDir, { recursive: true, mode: 0o700 });
    try {
      chmodSync(tempDir, 0o700);
    } catch {
      // Ignore on unsupported platforms
    }
  } else {
    tempDir = createPrivateTempDir();
  }

  let tempDirRemoved = false;
  const cleanupTempDir = (force = false) => {
    if (tempDirRemoved) return;
    if (validSessionId && !force) return;
    tempDirRemoved = true;
    safeRemoveDir(tempDir);
  };

  const hashFile = path.join(tempDir, "target.hash");
  const wordlistFile = path.join(tempDir, "candidates.txt");
  const ruleFile = path.join(tempDir, "naiwahashkey.rule");
  const outFile = path.join(tempDir, "recovered.txt");
  const restoreFilePath = validSessionId ? path.join(tempDir, `${validSessionId}.restore`) : undefined;

  const canRestoreExisting = Boolean(validSessionId && restoreSession && restoreFilePath && existsSync(restoreFilePath));

  let args: string[];
  try {
    if (canRestoreExisting && restoreFilePath && validSessionId) {
      args = [
        "--session", validSessionId,
        "--restore",
        "--restore-file-path", restoreFilePath,
        "--status", "--status-json", "--quiet",
      ];
    } else {
      if (validSessionId) {
        for (const f of [hashFile, wordlistFile, ruleFile, outFile, restoreFilePath].filter(Boolean) as string[]) {
          if (existsSync(f)) {
            try {
              rmSync(f, { force: true });
            } catch {
              // Ignore
            }
          }
        }
      }
      writePrivateFile(hashFile, `${hashString.trim()}\n`);
      if (attack.mode === "dictionary") {
        writeCandidateLines(wordlistFile, attack.candidates);
      } else if (attack.mode === "rules") {
        writeCandidateLines(wordlistFile, attack.baseWords);
        const rules = hashcatRuleLines(attack.config);
        writePrivateFile(ruleFile, `${rules.join("\n")}\n`);
      }
      args = buildRemoteHashcatArgs({
        hashFile,
        outFile,
        wordlistFile,
        ruleFile,
        hashcatMode,
        attack,
        deviceMode,
        workloadProfile,
        gpuAvailable,
        limit,
        skip: skip && skip > 0 ? skip : undefined,
        sessionId: validSessionId,
        restoreFilePath,
        hwmonTempAbort,
      });
    }
  } catch (validationError) {
    cleanupTempDir(true);
    throw validationError;
  }

  let child: ChildProcessWithoutNullStreams;
  try {
    child = spawn(hashcatBin, args, { stdio: ["pipe", "pipe", "pipe"] });
  } catch (spawnErr) {
    cleanupTempDir(true);
    throw spawnErr;
  }

  const startedAt = Date.now();
  let progress: CrackProgress = { tried: 0, total: 0, speed: 0, elapsedMs: 0, etaSeconds: null };
  let cancelled = false;
  let settled = false;
  let resolveResult: (result: CrackResult) => void;
  const resultPromise = new Promise<CrackResult>((resolve) => {
    resolveResult = resolve;
  });

  const settle = (result: CrackResult) => {
    if (settled) return;
    settled = true;
    // Keep session files on cancel or thermal/runtime abort with progress so user can resume;
    // clean them up once the run finishes (found / exhausted) or failed before making progress.
    const preserveSession = result.status === "cancelled" || (result.status === "error" && result.tried > 0);
    cleanupTempDir(!preserveSession);
    resolveResult(result);
  };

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
        const deviceSummary = summarizeStatusDevices(json, detectedDevices);
        const devices = extractStatusDevices(json, detectedDevices);
        progress = { tried, total, speed, elapsedMs, etaSeconds, deviceSummary, devices };
        onProgress?.(progress);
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
    settle({
      status: "error",
      tried: progress.tried,
      total: progress.total,
      elapsedMs,
      avgSpeed: 0,
      errorMessage: `hashcat 进程启动失败：${err.message}`,
    });
  });

  child.on("close", (code, signal) => {
    if (settled) return;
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
    const avgSpeed = elapsedMs > 0 ? (progress.tried / elapsedMs) * 1000 : 0;
    if (cancelled) {
      settle({ status: "cancelled", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed });
    } else if (recoveredPassword !== undefined) {
      const tried = Math.max(1, progress.tried);
      settle({
        status: "found",
        password: recoveredPassword,
        tried,
        total: progress.total,
        elapsedMs,
        avgSpeed: elapsedMs > 0 ? (tried / elapsedMs) * 1000 : 0,
      });
    } else if (code === 0 || code === 1) {
      settle({ status: "exhausted", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed });
    } else {
      const meaningfulStderr = stderrLines.filter((l) => !l.includes("nvmlDeviceGetFanSpeed(): Not Supported"));
      const joined = meaningfulStderr.join("；");
      const detail = joined.includes("Temperature limit on GPU")
        ? "显卡温度达到保护阈值，已自动停止并保存当前进度。请在「设置 → 算力加速」中调低性能档位（如改为省电/均衡）或调高温度保护上限后再点「继续上次进度」。"
        : joined.length > 0
          ? joined
          : `hashcat 异常退出（code=${String(code)}, signal=${String(signal)}）。`;
      settle({ status: "error", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed: 0, errorMessage: detail });
    }
  });

  return {
    result: resultPromise,
    cancel: () => {
      if (settled) return;
      cancelled = true;
      if (!child.killed) {
        if (validSessionId && !child.stdin.destroyed) {
          // Ask Hashcat to quit cleanly and flush its `.restore` checkpoint before falling back to SIGKILL.
          try {
            child.stdin.write("q");
          } catch {
            // Ignore write errors
          }
          const killTimer = setTimeout(() => {
            if (!child.killed) {
              try {
                child.kill("SIGKILL");
              } catch {
                // Ignore
              }
            }
          }, 400);
          killTimer.unref?.();
        } else {
          try {
            child.kill("SIGKILL");
          } catch {
            // Ignore
          }
        }
      }
      const elapsedMs = Date.now() - startedAt;
      const avgSpeed = elapsedMs > 0 ? (progress.tried / elapsedMs) * 1000 : 0;
      settle({ status: "cancelled", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed });
    },
    pause: () => {
      if (settled || child.stdin.destroyed) return false;
      child.stdin.write("p");
      return true;
    },
    resume: () => {
      if (settled || child.stdin.destroyed) return false;
      child.stdin.write("r");
      return true;
    },
  };
}
