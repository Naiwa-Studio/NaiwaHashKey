#!/usr/bin/env node
// NaiwaHashKey Remote GPU Worker (zero runtime dependencies, Apache-2.0)


// src/remote/worker.ts
import { execFile as execFile2 } from "node:child_process";
import { randomUUID, randomBytes as randomBytes2, createHash, timingSafeEqual } from "node:crypto";
import http from "node:http";
import os2 from "node:os";
import path2 from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

// src/core/crack/hashcatRunner.ts
import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chmodSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
var MAX_WORDLIST_BYTES = 64 * 1024 * 1024;
var MAX_MASK_LENGTH = 64;
var RULE_ORDER = [
  "capitalize",
  "upper",
  "lower",
  "reverse",
  "duplicate",
  "appendDigits",
  "appendYears",
  "appendSymbols",
  "leet"
];
function parseHashcatDevices(output) {
  const devices = [];
  const seen = /* @__PURE__ */ new Set();
  const seenIds = /* @__PURE__ */ new Set();
  let sectionDefaultType = null;
  let currentId = null;
  let currentAliasId = null;
  let currentType = null;
  let currentName = null;
  const flush = () => {
    if (currentId !== null && currentName) {
      if (currentAliasId !== null && seenIds.has(currentAliasId)) {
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
function inferDeviceType(name) {
  const lower = name.toLowerCase();
  if (lower.includes("nvidia") || lower.includes("geforce") || lower.includes("rtx") || lower.includes("gtx") || lower.includes("tesla") || lower.includes("quadro") || lower.includes("a100") || lower.includes("h100") || lower.includes("h200") || lower.includes("l40") || lower.includes("v100") || lower.includes("radeon") || lower.includes("amd") || lower.includes("arc") || lower.includes("apple m") || lower.includes("gpu")) {
    return "gpu";
  }
  if (lower.includes("cpu") || lower.includes("xeon") || lower.includes("ryzen") || lower.includes("core(tm)")) {
    return "cpu";
  }
  return "other";
}
function execFileOutput(bin, args, timeoutMs = 8e3) {
  return new Promise((resolve) => {
    execFile(bin, args, { timeout: timeoutMs, maxBuffer: 2 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({
        ok: !error,
        stdout: typeof stdout === "string" ? stdout : String(stdout ?? ""),
        stderr: typeof stderr === "string" ? stderr : String(stderr ?? "")
      });
    });
  });
}
async function detectHashcat(hashcatBin = "hashcat") {
  const ver = await execFileOutput(hashcatBin, ["--version"]);
  if (!ver.ok) {
    return { available: false, version: null, devices: [], gpuAvailable: false };
  }
  const versionLine = ver.stdout.trim().split(/\r?\n/)[0]?.trim() || null;
  const info = await execFileOutput(hashcatBin, ["-I"]);
  const combined = `${info.stdout}
${info.stderr}`;
  const devices = parseHashcatDevices(combined);
  const gpuAvailable = devices.some((d) => d.type === "gpu");
  return {
    available: true,
    version: versionLine,
    devices,
    gpuAvailable
  };
}
function hashcatAppendRule(suffix) {
  return Array.from(suffix).map((ch) => `$${ch}`).join(" ");
}
function hashcatRuleLines(config) {
  if (!config || !Array.isArray(config.enabledRules)) {
    throw new Error("\u89C4\u5219\u653B\u51FB\u7F3A\u5C11\u6709\u6548\u914D\u7F6E\u3002");
  }
  for (const rule of config.enabledRules) {
    if (!RULE_ORDER.includes(rule)) {
      throw new Error(`\u4E0D\u652F\u6301\u7684\u89C4\u5219\u9884\u8BBE\uFF1A${String(rule)}`);
    }
  }
  const lines = [];
  if (config.includeOriginal) lines.push(":");
  for (const rule of RULE_ORDER) {
    if (!config.enabledRules.includes(rule)) continue;
    switch (rule) {
      case "capitalize":
        lines.push("c");
        break;
      case "upper":
        lines.push("u");
        break;
      case "lower":
        lines.push("l");
        break;
      case "reverse":
        lines.push("r");
        break;
      case "duplicate":
        lines.push("d");
        break;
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
    throw new Error("\u89C4\u5219\u653B\u51FB\u81F3\u5C11\u9700\u8981\u542F\u7528\u4E00\u6761\u89C4\u5219\u6216\u5305\u542B\u539F\u8BCD\u3002");
  }
  return lines;
}
function buildBruteMask(config) {
  if (!config || !Number.isInteger(config.minLength) || !Number.isInteger(config.maxLength) || config.minLength < 1 || config.maxLength > 16 || config.minLength > config.maxLength) {
    throw new Error("\u66B4\u529B\u679A\u4E3E\u957F\u5EA6\u9700\u6EE1\u8DB3 1 \u2264 \u6700\u5C0F\u957F\u5EA6 \u2264 \u6700\u5927\u957F\u5EA6 \u2264 16\u3002");
  }
  const standard = [
    [Boolean(config.digits), "?d", "0123456789"],
    [Boolean(config.lower), "?l", "abcdefghijklmnopqrstuvwxyz"],
    [Boolean(config.upper), "?u", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
    [Boolean(config.symbols), "?s", " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~"]
  ];
  const selected = standard.filter(([enabled]) => enabled);
  const customChars = typeof config.customChars === "string" ? config.customChars : "";
  if (selected.length === 1 && customChars.length === 0) {
    return { customCharset: null, mask: selected[0][1].repeat(config.maxLength) };
  }
  const unique = [];
  const seen = /* @__PURE__ */ new Set();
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
    throw new Error("\u66B4\u529B\u679A\u4E3E\u81F3\u5C11\u9700\u8981 1 \u4E2A\u5019\u9009\u5B57\u7B26\u3002");
  }
  const escaped = unique.map((ch) => ch === "?" ? "??" : ch).join("");
  return { customCharset: escaped, mask: "?1".repeat(config.maxLength) };
}
function buildRemoteHashcatArgs(options) {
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
    hwmonTempAbort
  } = options;
  if (!Number.isInteger(hashcatMode) || hashcatMode <= 0) {
    throw new Error("\u7F3A\u5C11\u6709\u6548\u7684 Hashcat \u6A21\u5F0F\u7F16\u53F7\u3002");
  }
  if (![1, 2, 3, 4].includes(workloadProfile)) {
    throw new Error("Hashcat \u8D1F\u8F7D\u6863\u4F4D\u5FC5\u987B\u4E3A 1 \u5230 4\u3002");
  }
  const args = [
    "-m",
    String(hashcatMode),
    "--status",
    "--status-json",
    "--quiet",
    "--potfile-disable",
    "--outfile",
    outFile,
    "--outfile-format",
    "2",
    "-w",
    String(workloadProfile)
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
  if (skip !== void 0 && skip > 0) {
    if (!Number.isInteger(skip) || skip < 0) {
      throw new Error("skip \u5FC5\u987B\u4E3A\u975E\u8D1F\u6574\u6570\u3002");
    }
    args.push("--skip", String(skip));
  }
  if (limit !== void 0) {
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new Error("limit \u5FC5\u987B\u4E3A\u6B63\u6574\u6570\u3002");
    }
    args.push("--limit", String(limit));
  }
  if (deviceMode === "gpu") {
    if (!gpuAvailable) {
      throw new Error("\u672A\u68C0\u6D4B\u5230\u53EF\u7528 GPU \u8BBE\u5907\u3002\u8BF7\u5728\u8BBE\u7F6E\u4E2D\u5207\u6362\u4E3A\u300C\u81EA\u52A8\u56DE\u9000 CPU\u300D\u6216\u68C0\u67E5\u663E\u5361\u9A71\u52A8 / OpenCL / CUDA\u3002");
    }
    args.push("-D", "2");
  } else if (deviceMode === "auto") {
    if (gpuAvailable) {
      args.push("-D", "2");
    }
  } else if (deviceMode === "cpu") {
    args.push("-D", "1");
  } else {
    throw new Error(`\u4E0D\u652F\u6301\u7684\u8BBE\u5907\u6A21\u5F0F\uFF1A${String(deviceMode)}`);
  }
  switch (attack.mode) {
    case "dictionary":
      if (!wordlistFile) throw new Error("\u5B57\u5178\u653B\u51FB\u7F3A\u5C11\u5019\u9009\u8BCD\u8868\u6587\u4EF6\u3002");
      args.push("-a", "0", hashFile, wordlistFile);
      break;
    case "mask": {
      const mask = attack.config?.mask ?? "";
      const maskLen = Array.from(mask).length;
      if (maskLen === 0 || maskLen > MAX_MASK_LENGTH) {
        throw new Error(`\u63A9\u7801\u4E3A\u7A7A\u6216\u8D85\u8FC7 ${MAX_MASK_LENGTH} \u5B57\u7B26\u4E0A\u9650\u3002`);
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
        "-a",
        "3",
        "--increment",
        `--increment-min=${attack.config.minLength}`,
        `--increment-max=${attack.config.maxLength}`
      );
      if (customCharset !== null) args.push("-1", customCharset);
      args.push(hashFile, mask);
      break;
    }
    case "rules":
      if (!wordlistFile || !ruleFile) throw new Error("\u89C4\u5219\u653B\u51FB\u7F3A\u5C11\u8BCD\u8868\u6216\u89C4\u5219\u6587\u4EF6\u3002");
      args.push("-a", "0", "-r", ruleFile, hashFile, wordlistFile);
      break;
    default:
      throw new Error("\u4E0D\u652F\u6301\u7684\u653B\u51FB\u6A21\u5F0F\u3002");
  }
  return args;
}
function createPrivateTempDir() {
  const unique = `naiwahashkey-remote-${process.pid}-${Date.now()}-${randomBytes(4).toString("hex")}`;
  const dir = path.join(os.tmpdir(), unique);
  mkdirSync(dir, { recursive: true, mode: 448 });
  try {
    chmodSync(dir, 448);
  } catch {
  }
  return dir;
}
function writePrivateFile(filePath, content) {
  const fd = openSync(filePath, "wx", 384);
  try {
    writeFileSync(fd, content, "utf8");
  } finally {
    closeSync(fd);
  }
  try {
    chmodSync(filePath, 384);
  } catch {
  }
}
function writeCandidateLines(filePath, candidates) {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new Error("\u653B\u51FB\u6A21\u5F0F\u6CA1\u6709\u751F\u6210\u4EFB\u4F55\u5019\u9009\u5BC6\u7801\u3002");
  }
  let totalBytes = 0;
  const chunks = [];
  for (const candidate of candidates) {
    if (typeof candidate !== "string") {
      throw new Error("\u5019\u9009\u5BC6\u7801\u5217\u8868\u5305\u542B\u65E0\u6548\u6761\u76EE\u3002");
    }
    if (candidate.includes("\n") || candidate.includes("\r")) {
      throw new Error("\u5019\u9009\u5BC6\u7801\u5305\u542B\u6362\u884C\u7B26\uFF0C\u65E0\u6CD5\u5B89\u5168\u5199\u5165 Hashcat \u884C\u5F0F\u8BCD\u8868\u3002");
    }
    totalBytes += Buffer.byteLength(candidate, "utf8") + 1;
    if (totalBytes > MAX_WORDLIST_BYTES) {
      throw new Error("\u8BCD\u8868\u4F53\u79EF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    }
    chunks.push(candidate);
  }
  writePrivateFile(filePath, `${chunks.join("\n")}
`);
}
function safeRemoveDir(dir) {
  if (!dir) return;
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
  }
}
function numberAt(value, index) {
  if (!Array.isArray(value)) return 0;
  const item = value[index];
  if (typeof item === "number" && Number.isFinite(item)) return item;
  if (typeof item === "string") {
    const parsed = Number(item);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}
function extractStatusDevices(json, detectedDevices) {
  const devices = Array.isArray(json.devices) ? json.devices : [];
  const out = [];
  for (const rawDev of devices) {
    if (!rawDev || typeof rawDev !== "object") continue;
    const dev = rawDev;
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
function summarizeStatusDevices(json, detectedDevices) {
  const devices = Array.isArray(json.devices) ? json.devices : [];
  if (devices.length === 0) return void 0;
  const parts = [];
  for (const rawDev of devices) {
    if (!rawDev || typeof rawDev !== "object") continue;
    const dev = rawDev;
    const id = typeof dev.device_id === "number" ? dev.device_id : null;
    const matched = id !== null ? detectedDevices.find((d) => d.id === id) : void 0;
    const rawName = typeof dev.device_name === "string" && dev.device_name.trim() ? dev.device_name.trim() : matched?.name ?? (id !== null ? `Device #${id}` : "GPU");
    const temp = typeof dev.temp === "number" && dev.temp > 0 ? `${dev.temp}\xB0C` : null;
    const util = typeof dev.util === "number" && dev.util >= 0 ? `${dev.util}%` : null;
    const metrics = [util, temp].filter(Boolean).join(" \xB7 ");
    parts.push(metrics ? `${rawName} (${metrics})` : rawName);
  }
  return parts.length > 0 ? parts.join(" | ") : void 0;
}
function runHashcatJob(opts) {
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
    onProgress
  } = opts;
  if (typeof hashString !== "string" || hashString.trim().length === 0 || hashString.includes("\n") || hashString.includes("\r")) {
    throw new Error("hashString \u5FC5\u987B\u4E3A\u975E\u7A7A\u5355\u884C\u5B57\u7B26\u4E32\u3002");
  }
  const validSessionId = typeof sessionId === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(sessionId) ? sessionId : void 0;
  let tempDir;
  if (validSessionId) {
    tempDir = path.join(os.tmpdir(), "naiwahashkey-sessions", validSessionId);
    mkdirSync(tempDir, { recursive: true, mode: 448 });
    try {
      chmodSync(tempDir, 448);
    } catch {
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
  const restoreFilePath = validSessionId ? path.join(tempDir, `${validSessionId}.restore`) : void 0;
  const canRestoreExisting = Boolean(validSessionId && restoreSession && restoreFilePath && existsSync(restoreFilePath));
  let args;
  try {
    if (canRestoreExisting && restoreFilePath && validSessionId) {
      args = [
        "--session",
        validSessionId,
        "--restore",
        "--restore-file-path",
        restoreFilePath,
        "--status",
        "--status-json",
        "--quiet"
      ];
    } else {
      if (validSessionId) {
        for (const f of [hashFile, wordlistFile, ruleFile, outFile, restoreFilePath].filter(Boolean)) {
          if (existsSync(f)) {
            try {
              rmSync(f, { force: true });
            } catch {
            }
          }
        }
      }
      writePrivateFile(hashFile, `${hashString.trim()}
`);
      if (attack.mode === "dictionary") {
        writeCandidateLines(wordlistFile, attack.candidates);
      } else if (attack.mode === "rules") {
        writeCandidateLines(wordlistFile, attack.baseWords);
        const rules = hashcatRuleLines(attack.config);
        writePrivateFile(ruleFile, `${rules.join("\n")}
`);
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
        skip: skip && skip > 0 ? skip : void 0,
        sessionId: validSessionId,
        restoreFilePath,
        hwmonTempAbort
      });
    }
  } catch (validationError) {
    cleanupTempDir(true);
    throw validationError;
  }
  let child;
  try {
    child = spawn(hashcatBin, args, { stdio: ["pipe", "pipe", "pipe"] });
  } catch (spawnErr) {
    cleanupTempDir(true);
    throw spawnErr;
  }
  const startedAt = Date.now();
  let progress = { tried: 0, total: 0, speed: 0, elapsedMs: 0, etaSeconds: null };
  let cancelled = false;
  let settled = false;
  let resolveResult;
  const resultPromise = new Promise((resolve) => {
    resolveResult = resolve;
  });
  const settle = (result) => {
    if (settled) return;
    settled = true;
    const preserveSession = result.status === "cancelled" || result.status === "error" && result.tried > 0;
    cleanupTempDir(!preserveSession);
    resolveResult(result);
  };
  let stdoutBuf = "";
  const stderrLines = [];
  child.stdout.on("data", (chunk) => {
    stdoutBuf += chunk.toString("utf8");
    let newlineIdx = stdoutBuf.indexOf("\n");
    while (newlineIdx !== -1) {
      const line = stdoutBuf.slice(0, newlineIdx).trim();
      stdoutBuf = stdoutBuf.slice(newlineIdx + 1);
      newlineIdx = stdoutBuf.indexOf("\n");
      if (!line) continue;
      try {
        const json = JSON.parse(line);
        const tried = numberAt(json.progress, 0);
        const total = numberAt(json.progress, 1);
        const speed = Array.isArray(json.devices) ? json.devices.reduce((sum, dev) => {
          if (dev && typeof dev === "object" && typeof dev.speed === "number") {
            return sum + dev.speed;
          }
          return sum;
        }, 0) : 0;
        const elapsedMs = Date.now() - startedAt;
        const etaSeconds = speed > 0 && total > tried ? Math.max(0, (total - tried) / speed) : null;
        const deviceSummary = summarizeStatusDevices(json, detectedDevices);
        const devices = extractStatusDevices(json, detectedDevices);
        progress = { tried, total, speed, elapsedMs, etaSeconds, deviceSummary, devices };
        onProgress?.(progress);
      } catch {
      }
    }
  });
  child.stderr.on("data", (chunk) => {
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
      errorMessage: `hashcat \u8FDB\u7A0B\u542F\u52A8\u5931\u8D25\uFF1A${err.message}`
    });
  });
  child.on("close", (code, signal) => {
    if (settled) return;
    const elapsedMs = Date.now() - startedAt;
    let recoveredPassword;
    if (existsSync(outFile)) {
      try {
        const outText = readFileSync(outFile, "utf8");
        const firstLine = outText.split(/\r?\n/)[0];
        if (firstLine !== void 0 && (firstLine.length > 0 || outText.includes("\n"))) {
          recoveredPassword = firstLine;
        }
      } catch {
      }
    }
    const avgSpeed = elapsedMs > 0 ? progress.tried / elapsedMs * 1e3 : 0;
    if (cancelled) {
      settle({ status: "cancelled", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed });
    } else if (recoveredPassword !== void 0) {
      const tried = Math.max(1, progress.tried);
      settle({
        status: "found",
        password: recoveredPassword,
        tried,
        total: progress.total,
        elapsedMs,
        avgSpeed: elapsedMs > 0 ? tried / elapsedMs * 1e3 : 0
      });
    } else if (code === 0 || code === 1) {
      settle({ status: "exhausted", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed });
    } else {
      const meaningfulStderr = stderrLines.filter((l) => !l.includes("nvmlDeviceGetFanSpeed(): Not Supported"));
      const joined = meaningfulStderr.join("\uFF1B");
      const detail = joined.includes("Temperature limit on GPU") ? "\u663E\u5361\u6E29\u5EA6\u8FBE\u5230\u4FDD\u62A4\u9608\u503C\uFF0C\u5DF2\u81EA\u52A8\u505C\u6B62\u5E76\u4FDD\u5B58\u5F53\u524D\u8FDB\u5EA6\u3002\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 \u7B97\u529B\u52A0\u901F\u300D\u4E2D\u8C03\u4F4E\u6027\u80FD\u6863\u4F4D\uFF08\u5982\u6539\u4E3A\u7701\u7535/\u5747\u8861\uFF09\u6216\u8C03\u9AD8\u6E29\u5EA6\u4FDD\u62A4\u4E0A\u9650\u540E\u518D\u70B9\u300C\u7EE7\u7EED\u4E0A\u6B21\u8FDB\u5EA6\u300D\u3002" : joined.length > 0 ? joined : `hashcat \u5F02\u5E38\u9000\u51FA\uFF08code=${String(code)}, signal=${String(signal)}\uFF09\u3002`;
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
          try {
            child.stdin.write("q");
          } catch {
          }
          const killTimer = setTimeout(() => {
            if (!child.killed) {
              try {
                child.kill("SIGKILL");
              } catch {
              }
            }
          }, 400);
          killTimer.unref?.();
        } else {
          try {
            child.kill("SIGKILL");
          } catch {
          }
        }
      }
      const elapsedMs = Date.now() - startedAt;
      const avgSpeed = elapsedMs > 0 ? progress.tried / elapsedMs * 1e3 : 0;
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
    }
  };
}

// src/remote/worker.ts
var execFileAsync = promisify(execFile2);
var WORKER_VERSION = "0.4.1";
var DEFAULT_HOST = "127.0.0.1";
var DEFAULT_PORT = 8787;
var DEFAULT_MAX_BODY_BYTES = 16 * 1024 * 1024;
var MAX_COMPLETED_JOBS = 16;
var VITALS_POLL_INTERVAL_MS = 3e3;
var VALID_JOB_ID = /^[A-Za-z0-9_-]{1,128}$/;
async function defaultProbeGpu() {
  const { stdout } = await execFileAsync(
    "nvidia-smi",
    ["--query-gpu=index,name,temperature.gpu,utilization.gpu", "--format=csv,noheader,nounits"],
    { timeout: 4e3 }
  );
  const entries = [];
  for (const line of stdout.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    const [idxRaw, nameRaw, tempRaw, utilRaw] = line.split(",").map((part) => part.trim());
    const id = Number.parseInt(idxRaw, 10);
    if (!Number.isInteger(id)) continue;
    const tempC = Number.parseFloat(tempRaw);
    const utilPercent = Number.parseFloat(utilRaw);
    entries.push({
      id,
      name: nameRaw || `GPU #${id}`,
      tempC: Number.isFinite(tempC) ? tempC : null,
      utilPercent: Number.isFinite(utilPercent) ? utilPercent : null
    });
  }
  return entries;
}
function generateWorkerToken() {
  return `nwk_${randomBytes2(24).toString("hex")}`;
}
function sha256Digest(value) {
  return createHash("sha256").update(value, "utf8").digest();
}
function verifyBearerToken(authHeader, expectedToken) {
  if (!authHeader || !expectedToken) return false;
  if (authHeader.includes("\r") || authHeader.includes("\n")) return false;
  if (authHeader.length < 7 || authHeader.slice(0, 6).toLowerCase() !== "bearer") return false;
  const separator = authHeader[6];
  if (separator !== " " && separator !== "	") return false;
  const provided = authHeader.slice(7).trim();
  if (!provided) return false;
  return timingSafeEqual(sha256Digest(provided), sha256Digest(expectedToken));
}
function readJsonBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let received = 0;
    let settled = false;
    req.on("data", (chunk) => {
      if (settled) return;
      received += chunk.length;
      if (received > maxBytes) {
        settled = true;
        reject(Object.assign(new Error("\u8BF7\u6C42\u4F53\u8D85\u8FC7\u5927\u5C0F\u9650\u5236\u3002"), { statusCode: 413 }));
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
        reject(Object.assign(new Error("\u8BF7\u6C42\u4F53\u4E0D\u662F\u5408\u6CD5\u7684 JSON\u3002"), { statusCode: 400 }));
      }
    });
    req.on("error", (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}
function writeSseEvent(res, event, data) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}
data: ${JSON.stringify(data)}

`);
}
async function createRemoteWorkerServer(options = {}) {
  const host = options.host ?? DEFAULT_HOST;
  const port = options.port ?? DEFAULT_PORT;
  const token = options.token?.trim() || generateWorkerToken();
  const hashcatBin = options.hashcatBin ?? "hashcat";
  const defaultDeviceMode = options.defaultDeviceMode ?? "gpu";
  const defaultWorkloadProfile = options.defaultWorkloadProfile ?? 3;
  const maxBodyBytes = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;
  const corsOrigin = options.corsOrigin;
  const detectFn = options.detectHashcatFn ?? (() => detectHashcat(hashcatBin));
  const probeGpuFn = options.probeGpuFn ?? defaultProbeGpu;
  const jobs = /* @__PURE__ */ new Map();
  let activeJobId = null;
  let closing = false;
  let idleGpuVitals = null;
  async function sampleIdleGpuVitals() {
    if (activeJobId) return;
    try {
      const entries = await probeGpuFn();
      idleGpuVitals = entries.length > 0 ? entries : null;
    } catch {
      idleGpuVitals = null;
    }
  }
  void sampleIdleGpuVitals();
  const vitalsTimer = setInterval(() => {
    void sampleIdleGpuVitals();
  }, VITALS_POLL_INTERVAL_MS);
  vitalsTimer.unref();
  function isDefaultAllowedOrigin(origin) {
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
  function pruneOldJobs() {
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
  function applyCors(req, res) {
    const reqOrigin = typeof req.headers.origin === "string" ? req.headers.origin.trim() : "";
    let allowedOrigin = null;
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
  function sendJson(req, res, statusCode, body) {
    applyCors(req, res);
    res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
  }
  function finishJob(job, result) {
    if (job.result !== null) return;
    job.result = result;
    job.status = result.status;
    job.handle = null;
    if (activeJobId === job.jobId) activeJobId = null;
    const payload = { jobId: job.jobId, ...result };
    for (const client of job.listeners) {
      writeSseEvent(client, "complete", payload);
      if (!client.writableEnded) client.end();
    }
    job.listeners.clear();
    pruneOldJobs();
  }
  function cancelTrackedJob(job) {
    if (job.result !== null) return;
    job.cancelled = true;
    job.handle?.cancel();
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
      sendJson(req, res, 404, { error: "\u672A\u627E\u5230\u5BF9\u5E94\u63A5\u53E3\u3002" });
      return;
    }
    if (!verifyBearerToken(req.headers.authorization, token)) {
      sendJson(req, res, 401, { error: "\u672A\u6388\u6743\uFF1A\u8BBF\u95EE\u5BC6\u94A5\u65E0\u6548\u6216\u7F3A\u5931\u3002" });
      return;
    }
    try {
      if (method === "GET" && pathname === "/api/health") {
        const detection = await detectFn();
        const health = {
          ok: true,
          version: WORKER_VERSION,
          engine: "remote-hashcat",
          hashcatAvailable: detection.available,
          hashcatVersion: detection.version,
          gpuAvailable: detection.gpuAvailable,
          defaultDeviceMode,
          defaultWorkloadProfile,
          devices: detection.devices,
          activeJobId
        };
        sendJson(req, res, 200, health);
        return;
      }
      if (method === "GET" && pathname === "/api/vitals") {
        const totalBytes = os2.totalmem();
        const usedBytes = totalBytes - os2.freemem();
        let gpu = [];
        let source = "unavailable";
        const activeJob = activeJobId ? jobs.get(activeJobId) : void 0;
        if (activeJob?.progress.devices && activeJob.progress.devices.length > 0) {
          gpu = activeJob.progress.devices;
          source = "job";
        } else if (idleGpuVitals && idleGpuVitals.length > 0) {
          gpu = idleGpuVitals;
          source = "idle-probe";
        }
        const vitals = {
          memory: { usedBytes, totalBytes, usedPercent: totalBytes > 0 ? usedBytes / totalBytes * 100 : 0 },
          gpu,
          source,
          sampledAt: Date.now()
        };
        sendJson(req, res, 200, vitals);
        return;
      }
      if (method === "POST" && pathname === "/api/jobs") {
        const rawBody = await readJsonBody(req, maxBodyBytes);
        if (!rawBody || typeof rawBody !== "object") {
          sendJson(req, res, 400, { error: "\u8BF7\u6C42\u4F53\u5FC5\u987B\u662F JSON \u5BF9\u8C61\u3002" });
          return;
        }
        const body = rawBody;
        const jobId = body.jobId?.trim() || `remote-${randomUUID()}`;
        if (!VALID_JOB_ID.test(jobId)) {
          sendJson(req, res, 400, { error: "jobId \u683C\u5F0F\u65E0\u6548\u3002" });
          return;
        }
        if (typeof body.hashString !== "string" || body.hashString.trim().length === 0 || body.hashString.includes("\n") || body.hashString.includes("\r")) {
          sendJson(req, res, 400, { error: "hashString \u5FC5\u987B\u4E3A\u975E\u7A7A\u5355\u884C\u5B57\u7B26\u4E32\u3002" });
          return;
        }
        if (typeof body.hashcatMode !== "number" || !Number.isInteger(body.hashcatMode) || body.hashcatMode <= 0) {
          sendJson(req, res, 400, { error: "hashcatMode \u5FC5\u987B\u4E3A\u6B63\u6574\u6570\u3002" });
          return;
        }
        if (!body.attack || typeof body.attack !== "object" || typeof body.attack.mode !== "string") {
          sendJson(req, res, 400, { error: "\u7F3A\u5C11\u6709\u6548\u7684 attack \u914D\u7F6E\u3002" });
          return;
        }
        const deviceMode = body.deviceMode === "gpu" || body.deviceMode === "auto" || body.deviceMode === "cpu" ? body.deviceMode : defaultDeviceMode;
        const workloadProfile = body.workloadProfile === 1 || body.workloadProfile === 2 || body.workloadProfile === 3 || body.workloadProfile === 4 ? body.workloadProfile : defaultWorkloadProfile;
        let limit;
        if (body.limit !== void 0) {
          if (typeof body.limit !== "number" || !Number.isInteger(body.limit) || body.limit <= 0) {
            sendJson(req, res, 400, { error: "limit \u5FC5\u987B\u4E3A\u6B63\u6574\u6570\u3002" });
            return;
          }
          limit = body.limit;
        }
        let skip;
        if (body.skip !== void 0) {
          if (typeof body.skip !== "number" || !Number.isInteger(body.skip) || body.skip < 0) {
            sendJson(req, res, 400, { error: "skip \u5FC5\u987B\u4E3A\u975E\u8D1F\u6574\u6570\u3002" });
            return;
          }
          skip = body.skip > 0 ? body.skip : void 0;
        }
        const sessionId = typeof body.sessionId === "string" && VALID_JOB_ID.test(body.sessionId.trim()) ? body.sessionId.trim() : void 0;
        const restoreSession = body.restoreSession === true;
        const hwmonTempAbort = body.hwmonTempAbort === 0 ? 0 : typeof body.hwmonTempAbort === "number" && Number.isInteger(body.hwmonTempAbort) && body.hwmonTempAbort >= 60 && body.hwmonTempAbort <= 110 ? body.hwmonTempAbort : void 0;
        let clientDisconnected = false;
        res.once("close", () => {
          if (!res.writableEnded) clientDisconnected = true;
        });
        const detection = await detectFn();
        if (closing || clientDisconnected || res.destroyed || res.writableEnded) {
          return;
        }
        if (!detection.available) {
          sendJson(req, res, 503, { error: "\u8FDC\u7A0B\u8282\u70B9\u672A\u627E\u5230\u53EF\u7528\u7684 hashcat \u53EF\u6267\u884C\u6587\u4EF6\u3002" });
          return;
        }
        if (activeJobId) {
          const previous = jobs.get(activeJobId);
          if (previous) cancelTrackedJob(previous);
        }
        const job = {
          jobId,
          status: "running",
          progress: { tried: 0, total: 0, speed: 0, elapsedMs: 0, etaSeconds: null },
          result: null,
          handle: null,
          cancelled: false,
          listeners: /* @__PURE__ */ new Set()
        };
        let runHandle;
        try {
          runHandle = runHashcatJob({
            hashcatBin,
            hashString: body.hashString,
            hashcatMode: body.hashcatMode,
            attack: body.attack,
            deviceMode,
            workloadProfile,
            gpuAvailable: detection.gpuAvailable,
            detectedDevices: detection.devices,
            limit,
            skip,
            sessionId,
            restoreSession,
            hwmonTempAbort,
            onProgress: (progress) => {
              job.progress = progress;
              for (const client of job.listeners) {
                writeSseEvent(client, "progress", { jobId, ...progress });
              }
            }
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "\u4EFB\u52A1\u53C2\u6570\u65E0\u6548\u6216 hashcat \u542F\u52A8\u5931\u8D25\u3002";
          sendJson(req, res, 400, { error: msg });
          return;
        }
        job.handle = runHandle;
        jobs.set(jobId, job);
        activeJobId = jobId;
        void runHandle.result.then((result) => finishJob(job, result));
        sendJson(req, res, 201, { jobId, status: "running", deviceMode, workloadProfile });
        return;
      }
      const jobMatch = pathname.match(/^\/api\/jobs\/([A-Za-z0-9_-]{1,128})(?:\/(events|pause|resume|cancel))?$/);
      if (jobMatch) {
        const [, jobId, action] = jobMatch;
        const job = jobs.get(jobId);
        if (!job) {
          sendJson(req, res, 404, { error: "\u672A\u627E\u5230\u5BF9\u5E94\u7684\u8FDC\u7A0B\u4EFB\u52A1\u3002" });
          return;
        }
        if (method === "GET" && !action) {
          sendJson(req, res, 200, {
            jobId: job.jobId,
            status: job.status,
            progress: job.progress,
            result: job.result
          });
          return;
        }
        if (method === "GET" && action === "events") {
          applyCors(req, res);
          res.writeHead(200, {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
            "X-Accel-Buffering": "no"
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
          }, 15e3);
          keepalive.unref();
          req.on("close", () => {
            clearInterval(keepalive);
            job.listeners.delete(res);
          });
          return;
        }
        if (method === "POST" && action === "pause") {
          if (job.result !== null || !job.handle?.pause()) {
            sendJson(req, res, 409, { error: "\u4EFB\u52A1\u5DF2\u7ED3\u675F\uFF0C\u65E0\u6CD5\u6682\u505C\u3002" });
            return;
          }
          job.status = "paused";
          sendJson(req, res, 200, { ok: true, status: "paused" });
          return;
        }
        if (method === "POST" && action === "resume") {
          if (job.result !== null || !job.handle?.resume()) {
            sendJson(req, res, 409, { error: "\u4EFB\u52A1\u5DF2\u7ED3\u675F\uFF0C\u65E0\u6CD5\u7EE7\u7EED\u3002" });
            return;
          }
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
      sendJson(req, res, 404, { error: "\u672A\u627E\u5230\u5BF9\u5E94\u63A5\u53E3\u3002" });
    } catch (error) {
      const statusCode = typeof error === "object" && error !== null && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 500;
      const message = error instanceof Error ? error.message : "\u8FDC\u7A0B\u7B97\u529B\u670D\u52A1\u5185\u90E8\u9519\u8BEF\u3002";
      if (!res.headersSent) {
        sendJson(req, res, statusCode, { error: message });
      }
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.off("error", reject);
      resolve();
    });
  });
  const addr = server.address();
  const boundPort = typeof addr === "object" && addr ? addr.port : port;
  const boundHost = typeof addr === "object" && addr ? addr.address : host;
  async function close() {
    if (closing) return;
    closing = true;
    clearInterval(vitalsTimer);
    for (const job of jobs.values()) {
      if (job.result === null) {
        cancelTrackedJob(job);
      }
    }
    await new Promise((resolve) => server.close(() => resolve()));
  }
  return {
    server,
    host: boundHost,
    port: boundPort,
    token,
    getAddress: () => ({
      host: boundHost,
      port: boundPort,
      url: `http://${boundHost === "::" || boundHost === "0.0.0.0" ? "127.0.0.1" : boundHost}:${boundPort}`
    }),
    close
  };
}
function parseCliArgs(argv, env) {
  const opts = {
    host: env.NAIWAHASHKEY_HOST || DEFAULT_HOST,
    port: env.NAIWAHASHKEY_PORT ? Number.parseInt(env.NAIWAHASHKEY_PORT, 10) : DEFAULT_PORT,
    token: env.NAIWAHASHKEY_TOKEN || void 0,
    hashcatBin: env.NAIWAHASHKEY_HASHCAT_BIN || "hashcat",
    corsOrigin: env.NAIWAHASHKEY_CORS_ORIGIN || void 0,
    defaultDeviceMode: env.NAIWAHASHKEY_DEVICE_MODE === "auto" || env.NAIWAHASHKEY_DEVICE_MODE === "cpu" || env.NAIWAHASHKEY_DEVICE_MODE === "gpu" ? env.NAIWAHASHKEY_DEVICE_MODE : "gpu",
    defaultWorkloadProfile: env.NAIWAHASHKEY_WORKLOAD && ["1", "2", "3", "4"].includes(env.NAIWAHASHKEY_WORKLOAD) ? Number(env.NAIWAHASHKEY_WORKLOAD) : 3
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--host" && next) {
      opts.host = next;
      i += 1;
    } else if (arg === "--port" && next) {
      opts.port = Number.parseInt(next, 10);
      i += 1;
    } else if (arg === "--token" && next) {
      opts.token = next;
      i += 1;
    } else if (arg === "--hashcat-bin" && next) {
      opts.hashcatBin = next;
      i += 1;
    } else if (arg === "--cors-origin" && next) {
      opts.corsOrigin = next;
      i += 1;
    } else if (arg === "--device-mode" && (next === "gpu" || next === "auto" || next === "cpu")) {
      opts.defaultDeviceMode = next;
      i += 1;
    } else if (arg === "--workload" && next && ["1", "2", "3", "4"].includes(next)) {
      opts.defaultWorkloadProfile = Number(next);
      i += 1;
    }
  }
  return opts;
}
async function runCli() {
  const opts = parseCliArgs(process.argv.slice(2), process.env);
  const detection = await detectHashcat(opts.hashcatBin);
  const handle = await createRemoteWorkerServer(opts);
  const addr = handle.getAddress();
  const modeLabel = opts.defaultDeviceMode === "gpu" ? `GPU \u52A0\u901F\u6A21\u5F0F (-D 2 -w ${opts.defaultWorkloadProfile ?? 3})` : opts.defaultDeviceMode === "cpu" ? `CPU \u6A21\u5F0F (-D 1 -w ${opts.defaultWorkloadProfile ?? 3})` : `\u81EA\u52A8\u6A21\u5F0F (-w ${opts.defaultWorkloadProfile ?? 3})`;
  console.log("");
  console.log("============================================================");
  console.log("  NaiwaHashKey Remote GPU Worker \u5DF2\u542F\u52A8 (v" + WORKER_VERSION + ")");
  console.log("============================================================");
  console.log(`  \u76D1\u542C\u5730\u5740 : ${handle.host}:${handle.port}`);
  console.log(`  \u9ED8\u8BA4\u6A21\u5F0F : ${modeLabel}`);
  console.log(`  Hashcat  : ${detection.available ? detection.version ?? "\u5DF2\u5C31\u7EEA" : "\u672A\u68C0\u6D4B\u5230\uFF08\u8BF7\u5148\u5B89\u88C5 hashcat\uFF09"}`);
  if (detection.devices.length > 0) {
    console.log("  \u7B97\u529B\u8BBE\u5907 :");
    for (const dev of detection.devices) {
      console.log(`    - #${dev.id} [${dev.type.toUpperCase()}] ${dev.name}`);
    }
  } else {
    console.log("  \u7B97\u529B\u8BBE\u5907 : \u672A\u68C0\u6D4B\u5230 GPU \u8BBE\u5907\uFF08\u5982\u65E0\u663E\u5361\u8BF7\u52A0 --device-mode auto\uFF09");
  }
  console.log("------------------------------------------------------------");
  console.log("  \u8BF7\u5728\u672C\u5730 NaiwaHashKey\u300C\u8BBE\u7F6E \u2192 \u8FDC\u7A0B Linux GPU \u8282\u70B9\u300D\u586B\u5165\uFF1A");
  console.log(`  \u672C\u5730\u7AEF\u53E3 : 127.0.0.1:${handle.port}`);
  console.log(`  \u8BBF\u95EE\u5BC6\u94A5 : ${handle.token}`);
  console.log("------------------------------------------------------------");
  console.log("  \u672C\u5730 SSH \u7AEF\u53E3\u8F6C\u53D1\u547D\u4EE4\uFF08\u5728\u4F60\u7684\u7535\u8111\u7EC8\u7AEF\u6267\u884C\uFF09\uFF1A");
  console.log(`  ssh -N -L ${handle.port}:127.0.0.1:${handle.port} <user>@<your-gpu-server>`);
  console.log("============================================================");
  console.log(`  \u5065\u5EB7\u68C0\u67E5 : ${addr.url}/api/health (\u9700\u643A\u5E26 Authorization: Bearer <token>)`);
  console.log("  \u6309 Ctrl+C \u505C\u6B62\u670D\u52A1\u5E76\u81EA\u52A8\u6E05\u7406\u4E34\u65F6\u6587\u4EF6\u3002");
  console.log("");
  const shutdown = async () => {
    await handle.close();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}
var isDirectExecution = (() => {
  try {
    return process.argv[1] !== void 0 && path2.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();
if (isDirectExecution) {
  void runCli();
}
export {
  buildBruteMask,
  buildRemoteHashcatArgs,
  createRemoteWorkerServer,
  detectHashcat,
  generateWorkerToken,
  hashcatRuleLines,
  parseHashcatDevices,
  runHashcatJob,
  verifyBearerToken
};
