import { execFile } from "node:child_process";
import { randomUUID, randomBytes, createHash, timingSafeEqual } from "node:crypto";
import http from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import type {
  AttackSpec,
  CrackProgress,
  CrackResult,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  RemoteWorkerHealth,
  RemoteWorkerVitals,
} from "../core/types.ts";
import {
  buildBruteMask,
  buildRemoteHashcatArgs,
  detectHashcat,
  hashcatRuleLines,
  parseHashcatDevices,
  runHashcatJob,
} from "../core/crack/hashcatRunner.ts";
import type { HashcatDetection, HashcatRunHandle } from "../core/crack/hashcatRunner.ts";

export { buildBruteMask, buildRemoteHashcatArgs, detectHashcat, hashcatRuleLines, parseHashcatDevices, runHashcatJob };
export type { HashcatDetection };

const execFileAsync = promisify(execFile);

const WORKER_VERSION = "0.4.0";
const DEFAULT_HOST = "127.0.0.1";
const DEFAULT_PORT = 8787;
const DEFAULT_MAX_BODY_BYTES = 16 * 1024 * 1024;
const MAX_COMPLETED_JOBS = 16;
const VITALS_POLL_INTERVAL_MS = 3000;

const VALID_JOB_ID = /^[A-Za-z0-9_-]{1,128}$/;

type GpuVitalsEntry = { id: number; name: string; tempC: number | null; utilPercent: number | null };

async function defaultProbeGpu(): Promise<GpuVitalsEntry[]> {
  const { stdout } = await execFileAsync(
    "nvidia-smi",
    ["--query-gpu=index,name,temperature.gpu,utilization.gpu", "--format=csv,noheader,nounits"],
    { timeout: 4000 },
  );
  const entries: GpuVitalsEntry[] = [];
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
      utilPercent: Number.isFinite(utilPercent) ? utilPercent : null,
    });
  }
  return entries;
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
  /** Best-effort idle-state GPU probe (e.g. nvidia-smi). Defaults to an nvidia-smi query; override for tests or non-NVIDIA setups. */
  probeGpuFn?: () => Promise<GpuVitalsEntry[]>;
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
  /** Optional hard cap on the number of candidates hashcat will try (`--limit`). */
  limit?: number;
  /** Optional skip offset (`--skip`) when resuming. */
  skip?: number;
  /** Optional persistent Hashcat session ID for `--session` / `--restore`. */
  sessionId?: string;
  /** When true, attempt to restore an existing persisted session checkpoint. */
  restoreSession?: boolean;
  /** GPU temperature abort limit in °C (0 = --hwmon-disable). */
  hwmonTempAbort?: number;
}

interface TrackedJob {
  jobId: string;
  status: "running" | "paused" | "found" | "exhausted" | "cancelled" | "error";
  progress: CrackProgress;
  result: CrackResult | null;
  handle: HashcatRunHandle | null;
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
  if (authHeader.includes("\r") || authHeader.includes("\n")) return false;
  if (authHeader.length < 7 || authHeader.slice(0, 6).toLowerCase() !== "bearer") return false;
  const separator = authHeader[6];
  if (separator !== " " && separator !== "\t") return false;
  const provided = authHeader.slice(7).trim();
  if (!provided) return false;
  return timingSafeEqual(sha256Digest(provided), sha256Digest(expectedToken));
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
  const probeGpuFn = options.probeGpuFn ?? defaultProbeGpu;

  const jobs = new Map<string, TrackedJob>();
  let activeJobId: string | null = null;
  let closing = false;
  let idleGpuVitals: GpuVitalsEntry[] | null = null;

  async function sampleIdleGpuVitals(): Promise<void> {
    if (activeJobId) return;
    try {
      const entries = await probeGpuFn();
      idleGpuVitals = entries.length > 0 ? entries : null;
    } catch {
      idleGpuVitals = null;
    }
  }

  void sampleIdleGpuVitals();
  const vitalsTimer = setInterval(() => { void sampleIdleGpuVitals(); }, VITALS_POLL_INTERVAL_MS);
  vitalsTimer.unref();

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

  function cancelTrackedJob(job: TrackedJob): void {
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

      if (method === "GET" && pathname === "/api/vitals") {
        const totalBytes = os.totalmem();
        const usedBytes = totalBytes - os.freemem();
        let gpu: GpuVitalsEntry[] = [];
        let source: RemoteWorkerVitals["source"] = "unavailable";
        const activeJob = activeJobId ? jobs.get(activeJobId) : undefined;
        if (activeJob?.progress.devices && activeJob.progress.devices.length > 0) {
          gpu = activeJob.progress.devices;
          source = "job";
        } else if (idleGpuVitals && idleGpuVitals.length > 0) {
          gpu = idleGpuVitals;
          source = "idle-probe";
        }
        const vitals: RemoteWorkerVitals = {
          memory: { usedBytes, totalBytes, usedPercent: totalBytes > 0 ? (usedBytes / totalBytes) * 100 : 0 },
          gpu,
          source,
          sampledAt: Date.now(),
        };
        sendJson(req, res, 200, vitals);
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

        let limit: number | undefined;
        if (body.limit !== undefined) {
          if (typeof body.limit !== "number" || !Number.isInteger(body.limit) || body.limit <= 0) {
            sendJson(req, res, 400, { error: "limit 必须为正整数。" });
            return;
          }
          limit = body.limit;
        }
        let skip: number | undefined;
        if (body.skip !== undefined) {
          if (typeof body.skip !== "number" || !Number.isInteger(body.skip) || body.skip < 0) {
            sendJson(req, res, 400, { error: "skip 必须为非负整数。" });
            return;
          }
          skip = body.skip > 0 ? body.skip : undefined;
        }
        const sessionId =
          typeof body.sessionId === "string" && VALID_JOB_ID.test(body.sessionId.trim())
            ? body.sessionId.trim()
            : undefined;
        const restoreSession = body.restoreSession === true;
        const hwmonTempAbort =
          body.hwmonTempAbort === 0
            ? 0
            : typeof body.hwmonTempAbort === "number" &&
                Number.isInteger(body.hwmonTempAbort) &&
                body.hwmonTempAbort >= 60 &&
                body.hwmonTempAbort <= 110
              ? body.hwmonTempAbort
              : undefined;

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

        const job: TrackedJob = {
          jobId,
          status: "running",
          progress: { tried: 0, total: 0, speed: 0, elapsedMs: 0, etaSeconds: null },
          result: null,
          handle: null,
          cancelled: false,
          listeners: new Set(),
        };

        let runHandle: HashcatRunHandle;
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
            },
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "任务参数无效或 hashcat 启动失败。";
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
          if (job.result !== null || !job.handle?.pause()) {
            sendJson(req, res, 409, { error: "任务已结束，无法暂停。" });
            return;
          }
          job.status = "paused";
          sendJson(req, res, 200, { ok: true, status: "paused" });
          return;
        }

        if (method === "POST" && action === "resume") {
          if (job.result !== null || !job.handle?.resume()) {
            sendJson(req, res, 409, { error: "任务已结束，无法继续。" });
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
    clearInterval(vitalsTimer);
    for (const job of jobs.values()) {
      if (job.result === null) {
        cancelTrackedJob(job);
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
