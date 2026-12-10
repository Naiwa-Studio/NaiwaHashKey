import type {
  CrackProgress,
  CrackResult,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  RemoteWorkerHealth,
  RemoteWorkerVitals,
} from "../types.ts";
import { estimateAttackKeyspace } from "./generators.ts";
import type { RecoveryEngine, RecoveryEngineStartOptions } from "./types.ts";

let nextRemoteJobSeq = 1;

export type EndpointNormalizationResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

export type RemoteProbeResult =
  | { ok: true; url: string; health: RemoteWorkerHealth }
  | { ok: false; url: string | null; error: string };

export type RemoteVitalsProbeResult =
  | { ok: true; url: string; vitals: RemoteWorkerVitals }
  | { ok: false; url: string | null; error: string };

function isLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === "127.0.0.1" || lower === "localhost" || lower === "::1" || lower === "[::1]";
}

export function normalizeRemoteEndpoint(input: string): EndpointNormalizationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "请先填写远程 GPU 节点端口或地址（如 127.0.0.1:8787）。" };
  }

  let candidate = trimmed;
  if (/^\d{1,5}$/.test(trimmed)) {
    const port = Number.parseInt(trimmed, 10);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return { ok: false, error: "端口号必须在 1 到 65535 之间。" };
    }
    candidate = `http://127.0.0.1:${port}`;
  } else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    candidate = `http://${trimmed}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: "远程节点地址格式无效，请填写如 127.0.0.1:8787 或 https://host:port。" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "远程节点仅支持 http://（仅本机回环）或 https:// 协议。" };
  }
  if (parsed.protocol === "http:" && !isLoopbackHost(parsed.hostname)) {
    return {
      ok: false,
      error: "为保护访问密钥与哈希安全，非本机地址必须使用 https://，或通过 SSH 端口转发连接 127.0.0.1。",
    };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "请勿在地址中嵌入用户名或密码，请使用独立的访问密钥（Token）。" };
  }
  if (parsed.search || parsed.hash) {
    return { ok: false, error: "远程节点地址不能包含查询参数或锚点。" };
  }
  if (!parsed.hostname) {
    return { ok: false, error: "远程节点缺少主机名。" };
  }
  if (parsed.port) {
    const port = Number.parseInt(parsed.port, 10);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return { ok: false, error: "远程节点端口号无效。" };
    }
  }

  const normalizedPath = parsed.pathname.replace(/\/+$/, "");
  return {
    ok: true,
    url: `${parsed.protocol}//${parsed.host}${normalizedPath}`,
  };
}

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && (error.name === "AbortError" || error.message.includes("aborted"));
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: unknown };
    if (typeof data?.error === "string" && data.error.trim()) return data.error.trim();
  } catch {
    // Ignore non-JSON body
  }
  return fallback;
}

function parseValidHealthPayload(value: unknown): RemoteWorkerHealth | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (
    v.ok !== true ||
    v.engine !== "remote-hashcat" ||
    typeof v.version !== "string" ||
    typeof v.hashcatAvailable !== "boolean" ||
    typeof v.gpuAvailable !== "boolean" ||
    !Array.isArray(v.devices)
  ) {
    return null;
  }
  if (v.defaultDeviceMode !== "gpu" && v.defaultDeviceMode !== "auto" && v.defaultDeviceMode !== "cpu") {
    return null;
  }
  if (
    v.defaultWorkloadProfile !== 1 &&
    v.defaultWorkloadProfile !== 2 &&
    v.defaultWorkloadProfile !== 3 &&
    v.defaultWorkloadProfile !== 4
  ) {
    return null;
  }
  const devices: RemoteWorkerHealth["devices"] = [];
  for (const rawDev of v.devices) {
    if (!rawDev || typeof rawDev !== "object") return null;
    const d = rawDev as Record<string, unknown>;
    if (
      typeof d.id !== "number" ||
      !Number.isInteger(d.id) ||
      typeof d.name !== "string" ||
      d.name.trim().length === 0 ||
      (d.type !== "gpu" && d.type !== "cpu" && d.type !== "other")
    ) {
      return null;
    }
    devices.push({ id: d.id, name: d.name.trim(), type: d.type });
  }
  return {
    ok: true,
    version: v.version,
    engine: "remote-hashcat",
    hashcatAvailable: v.hashcatAvailable,
    hashcatVersion: typeof v.hashcatVersion === "string" ? v.hashcatVersion : null,
    gpuAvailable: v.gpuAvailable,
    defaultDeviceMode: v.defaultDeviceMode,
    defaultWorkloadProfile: v.defaultWorkloadProfile,
    devices,
    activeJobId: typeof v.activeJobId === "string" ? v.activeJobId : null,
  };
}

export async function probeRemoteWorker(options: {
  endpoint: string;
  token: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}): Promise<RemoteProbeResult> {
  const normalized = normalizeRemoteEndpoint(options.endpoint);
  if (!normalized.ok) {
    return { ok: false, url: null, error: normalized.error };
  }
  const token = options.token.trim();
  if (!token) {
    return { ok: false, url: normalized.url, error: "请填写访问权限密钥（Token）。" };
  }

  const fetchFn = options.fetchFn ?? fetch;
  const timeoutMs = options.timeoutMs ?? 5000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = Date.now();

  try {
    const response = await fetchFn(`${normalized.url}/api/health`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        url: normalized.url,
        error: "访问权限密钥（Token）无效，请核对云端一键启动输出的密钥。",
      };
    }

    if (!response.ok) {
      const detail = await readErrorMessage(response, `远程节点返回异常状态（HTTP ${response.status}）。`);
      return { ok: false, url: normalized.url, error: detail };
    }

    let json: unknown;
    try {
      json = await response.json();
    } catch {
      return { ok: false, url: normalized.url, error: "远程节点响应不是合法的 JSON。" };
    }

    const parsedHealth = parseValidHealthPayload(json);
    if (!parsedHealth) {
      return { ok: false, url: normalized.url, error: "目标端口返回的健康检查数据格式无效。" };
    }

    const latencyMs = Math.max(0, Date.now() - startedAt);
    return {
      ok: true,
      url: normalized.url,
      health: {
        ...parsedHealth,
        latencyMs,
      },
    };
  } catch (error) {
    if (isAbortError(error)) {
      return {
        ok: false,
        url: normalized.url,
        error: "连接远程 GPU 节点超时，请确认云端服务与 SSH 端口转发已开启。",
      };
    }
    return {
      ok: false,
      url: normalized.url,
      error: `无法连接到远程 GPU 节点，请确认 SSH 端口转发或服务端口已开启（${errorText(error, "网络错误")}）。`,
    };
  } finally {
    clearTimeout(timer);
  }
}

function parseValidVitalsPayload(value: unknown): RemoteWorkerVitals | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;

  if (!v.memory || typeof v.memory !== "object") return null;
  const m = v.memory as Record<string, unknown>;
  if (
    typeof m.usedBytes !== "number" ||
    typeof m.totalBytes !== "number" ||
    typeof m.usedPercent !== "number"
  ) {
    return null;
  }

  if (!Array.isArray(v.gpu)) return null;
  const gpu: RemoteWorkerVitals["gpu"] = [];
  for (const rawDev of v.gpu) {
    if (!rawDev || typeof rawDev !== "object") return null;
    const d = rawDev as Record<string, unknown>;
    if (
      typeof d.id !== "number" ||
      !Number.isInteger(d.id) ||
      typeof d.name !== "string" ||
      d.name.trim().length === 0 ||
      (typeof d.tempC !== "number" && d.tempC !== null) ||
      (typeof d.utilPercent !== "number" && d.utilPercent !== null)
    ) {
      return null;
    }
    gpu.push({
      id: d.id,
      name: d.name.trim(),
      tempC: typeof d.tempC === "number" ? d.tempC : null,
      utilPercent: typeof d.utilPercent === "number" ? d.utilPercent : null,
    });
  }

  if (v.source !== "job" && v.source !== "idle-probe" && v.source !== "unavailable") return null;
  if (typeof v.sampledAt !== "number") return null;

  return {
    memory: { usedBytes: m.usedBytes, totalBytes: m.totalBytes, usedPercent: m.usedPercent },
    gpu,
    source: v.source,
    sampledAt: v.sampledAt,
  };
}

export async function fetchRemoteVitals(options: {
  endpoint: string;
  token: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}): Promise<RemoteVitalsProbeResult> {
  const normalized = normalizeRemoteEndpoint(options.endpoint);
  if (!normalized.ok) {
    return { ok: false, url: null, error: normalized.error };
  }
  const token = options.token.trim();
  if (!token) {
    return { ok: false, url: normalized.url, error: "请填写访问权限密钥（Token）。" };
  }

  const fetchFn = options.fetchFn ?? fetch;
  const timeoutMs = options.timeoutMs ?? 5000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(`${normalized.url}/api/vitals`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        url: normalized.url,
        error: "访问权限密钥（Token）无效，请核对云端一键启动输出的密钥。",
      };
    }

    if (!response.ok) {
      const detail = await readErrorMessage(response, `远程节点返回异常状态（HTTP ${response.status}）。`);
      return { ok: false, url: normalized.url, error: detail };
    }

    let json: unknown;
    try {
      json = await response.json();
    } catch {
      return { ok: false, url: normalized.url, error: "远程节点响应不是合法的 JSON。" };
    }

    const parsedVitals = parseValidVitalsPayload(json);
    if (!parsedVitals) {
      return { ok: false, url: normalized.url, error: "目标端口返回的节点状态数据格式无效。" };
    }

    return { ok: true, url: normalized.url, vitals: parsedVitals };
  } catch (error) {
    if (isAbortError(error)) {
      return {
        ok: false,
        url: normalized.url,
        error: "连接远程 GPU 节点超时，请确认云端服务与 SSH 端口转发已开启。",
      };
    }
    return {
      ok: false,
      url: normalized.url,
      error: `无法连接到远程 GPU 节点，请确认 SSH 端口转发或服务端口已开启（${errorText(error, "网络错误")}）。`,
    };
  } finally {
    clearTimeout(timer);
  }
}

function makeRemoteJobId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `remote-${crypto.randomUUID()}`;
  }
  return `remote-${Date.now().toString(36)}-${nextRemoteJobSeq++}`;
}

function initialProgress(total: number): CrackProgress {
  return { tried: 0, total, speed: 0, elapsedMs: 0, etaSeconds: null };
}

interface ParsedSseEvent {
  event: string;
  data: string;
}

function parseSseChunk(buffer: string): { events: ParsedSseEvent[]; rest: string } {
  const normalized = buffer.replace(/\r\n/g, "\n");
  const blocks = normalized.split("\n\n");
  const rest = blocks.pop() ?? "";
  const events: ParsedSseEvent[] = [];

  for (const block of blocks) {
    let eventName = "message";
    const dataLines: string[] = [];
    for (const line of block.split("\n")) {
      if (!line || line.startsWith(":")) continue;
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length > 0) {
      events.push({ event: eventName, data: dataLines.join("\n") });
    }
  }

  return { events, rest };
}

export interface RemoteHashcatEngineOptions {
  endpoint?: string;
  token?: string;
  fetchFn?: typeof fetch;
}

export class RemoteHashcatEngine implements RecoveryEngine {
  private started = false;
  private settled = false;
  private jobRegistered = false;
  private pendingControls: Array<"pause" | "resume"> = [];
  private controlChain: Promise<void> = Promise.resolve();
  private generation = 0;
  private jobId: string | null = null;
  private activeUrl: string | null = null;
  private activeToken: string | null = null;
  private streamAbort: AbortController | null = null;
  private onComplete: ((result: CrackResult) => void) | null = null;
  private lastProgress: CrackProgress = initialProgress(0);
  private readonly defaultEndpoint: string;
  private readonly defaultToken: string;
  private readonly fetchFn: typeof fetch;

  constructor(options: RemoteHashcatEngineOptions = {}) {
    this.defaultEndpoint = options.endpoint ?? "";
    this.defaultToken = options.token ?? "";
    this.fetchFn = options.fetchFn ?? fetch;
  }

  start(options: RecoveryEngineStartOptions): void {
    this.dispose();
    const generation = ++this.generation;
    this.started = true;
    this.settled = false;
    this.jobRegistered = false;
    this.pendingControls = [];
    this.controlChain = Promise.resolve();
    this.onComplete = options.onComplete;
    this.jobId = makeRemoteJobId();
    void this.startInternal(options, this.jobId, generation);
  }

  private isCurrentRun(generation: number, jobId: string): boolean {
    return this.started && !this.settled && this.generation === generation && this.jobId === jobId;
  }

  private async startInternal(
    options: RecoveryEngineStartOptions,
    jobId: string,
    generation: number,
  ): Promise<void> {
    const endpoint = options.remoteEndpoint ?? this.defaultEndpoint;
    const token = (options.remoteToken ?? this.defaultToken).trim();
    const normalized = normalizeRemoteEndpoint(endpoint);
    if (!normalized.ok) {
      if (this.isCurrentRun(generation, jobId)) this.finishError(normalized.error);
      return;
    }
    if (!token) {
      if (this.isCurrentRun(generation, jobId)) this.finishError("缺少远程 GPU 节点访问权限密钥（Token）。");
      return;
    }

    let total = options.candidates?.length ?? 0;
    try {
      if (!options.hashString) throw new Error("远程 Hashcat 碰撞缺少可导出的哈希字符串。");
      if (!Number.isInteger(options.hashcatMode) || (options.hashcatMode ?? 0) <= 0) {
        throw new Error("远程 Hashcat 碰撞缺少有效的 hashcat 模式编号。");
      }
      if (!options.attack) throw new Error("远程 Hashcat 碰撞缺少攻击模式配置。");
      const keyspace = estimateAttackKeyspace(options.attack);
      total = keyspace > BigInt(Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : Number(keyspace);
    } catch (error) {
      if (this.isCurrentRun(generation, jobId)) {
        this.finishError(errorText(error, "远程 Hashcat 任务参数无效。"));
      }
      return;
    }

    this.activeUrl = normalized.url;
    this.activeToken = token;
    this.lastProgress = initialProgress(total);
    const controller = new AbortController();
    this.streamAbort = controller;

    const deviceMode: HashcatDeviceMode = options.deviceMode ?? "gpu";
    const workloadProfile: HashcatWorkloadProfile = options.workloadProfile ?? 3;

    try {
      const startRes = await this.fetchFn(`${normalized.url}/api/jobs`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          jobId,
          hashString: options.hashString,
          hashcatMode: options.hashcatMode,
          attack: options.attack,
          deviceMode,
          workloadProfile,
          ...(options.hwmonTempAbort !== undefined ? { hwmonTempAbort: options.hwmonTempAbort } : {}),
          ...(options.skip && options.skip > 0 ? { skip: Math.floor(options.skip) } : {}),
          ...(options.sessionId ? { sessionId: options.sessionId } : {}),
          ...(options.restoreSession ? { restoreSession: true } : {}),
        }),
        signal: controller.signal,
      });

      if (!this.isCurrentRun(generation, jobId)) {
        // Compensate if the remote server accepted and created the job before cancel/dispose aborted locally.
        if (startRes.ok) {
          this.sendCancelDirect(normalized.url, token, jobId);
        }
        return;
      }

      if (startRes.status === 401 || startRes.status === 403) {
        this.finishError("远程 GPU 节点拒绝访问：访问密钥（Token）无效。");
        return;
      }
      if (!startRes.ok) {
        const msg = await readErrorMessage(startRes, `提交远程任务失败（HTTP ${startRes.status}）。`);
        this.finishError(msg);
        return;
      }

      this.jobRegistered = true;
      if (this.pendingControls.length > 0) {
        const queued = this.pendingControls.splice(0, this.pendingControls.length);
        for (const action of queued) {
          this.enqueueControl(action, jobId, generation);
        }
      }

      const eventsRes = await this.fetchFn(`${normalized.url}/api/jobs/${encodeURIComponent(jobId)}/events`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "text/event-stream",
        },
        signal: controller.signal,
      });

      if (!this.isCurrentRun(generation, jobId)) return;

      if (!eventsRes.ok || !eventsRes.body) {
        const msg = await readErrorMessage(eventsRes, `无法订阅远程进度流（HTTP ${eventsRes.status}）。`);
        this.finishError(msg);
        return;
      }

      const reader = eventsRes.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (this.isCurrentRun(generation, jobId)) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const { events, rest } = parseSseChunk(buffer);
        buffer = rest;

        for (const evt of events) {
          if (!this.isCurrentRun(generation, jobId)) return;
          if (evt.event === "progress") {
            try {
              const p = JSON.parse(evt.data) as Partial<CrackProgress>;
              const nextProgress: CrackProgress = {
                tried: p.tried ?? this.lastProgress.tried,
                total: p.total && p.total > 0 ? p.total : total,
                speed: p.speed ?? 0,
                elapsedMs: p.elapsedMs ?? this.lastProgress.elapsedMs,
                etaSeconds:
                  p.etaSeconds !== undefined
                    ? p.etaSeconds
                    : p.speed && (p.total ?? total) > (p.tried ?? 0)
                      ? Math.max(0, ((p.total ?? total) - (p.tried ?? 0)) / p.speed)
                      : null,
                currentCandidate: p.currentCandidate,
                totalLabel: p.totalLabel,
                deviceSummary: p.deviceSummary,
              };
              this.lastProgress = nextProgress;
              options.onProgress(nextProgress);
            } catch {
              // Ignore malformed progress event
            }
          } else if (evt.event === "complete") {
            try {
              const r = JSON.parse(evt.data) as Partial<CrackResult>;
              this.finish({
                status: r.status ?? "error",
                password: r.password,
                tried: r.tried ?? this.lastProgress.tried,
                total: r.total && r.total > 0 ? r.total : this.lastProgress.total,
                elapsedMs: r.elapsedMs ?? this.lastProgress.elapsedMs,
                avgSpeed: r.avgSpeed ?? 0,
                errorMessage: r.errorMessage,
              });
              return;
            } catch {
              this.finishError("远程节点返回了无法解析的结束消息。");
              return;
            }
          }
        }
      }

      if (this.isCurrentRun(generation, jobId)) {
        this.finishError("远程 GPU 进度流意外中断，请检查网络连接或 SSH 隧道状态。");
      }
    } catch (error) {
      if (!this.isCurrentRun(generation, jobId)) return;
      if (isAbortError(error)) return;
      this.finishError(`远程 GPU 节点通信失败：${errorText(error, "网络连接异常")}`);
    }
  }

  private async sendControl(
    action: "pause" | "resume",
    jobId: string,
    generation: number,
  ): Promise<void> {
    if (!this.activeUrl || !this.activeToken) return;
    try {
      const response = await this.fetchFn(
        `${this.activeUrl}/api/jobs/${encodeURIComponent(jobId)}/${action}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.activeToken}`,
            Accept: "application/json",
          },
        },
      );
      if (!response.ok) {
        const msg = await readErrorMessage(
          response,
          action === "pause" ? "无法暂停远程 GPU 任务。" : "无法恢复远程 GPU 任务。",
        );
        throw new Error(msg);
      }
    } catch (error) {
      if (!this.isCurrentRun(generation, jobId)) return;
      this.sendCancelBestEffort(jobId);
      this.finishError(
        errorText(error, action === "pause" ? "无法暂停远程 GPU 任务。" : "无法恢复远程 GPU 任务。"),
      );
    }
  }

  private sendCancelDirect(url: string, token: string, jobId: string): void {
    void this.fetchFn(`${url}/api/jobs/${encodeURIComponent(jobId)}/cancel`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }).catch(() => undefined);
  }

  private sendCancelBestEffort(jobId: string): void {
    if (!this.activeUrl || !this.activeToken) return;
    this.sendCancelDirect(this.activeUrl, this.activeToken, jobId);
  }

  private enqueueControl(action: "pause" | "resume", jobId: string, generation: number): void {
    this.controlChain = this.controlChain.then(async () => {
      if (!this.isCurrentRun(generation, jobId)) return;
      await this.sendControl(action, jobId, generation);
    });
  }

  pause(): void {
    if (!this.started || this.settled || !this.jobId) return;
    if (!this.jobRegistered) {
      this.pendingControls.push("pause");
      return;
    }
    this.enqueueControl("pause", this.jobId, this.generation);
  }

  resume(): void {
    if (!this.started || this.settled || !this.jobId) return;
    if (!this.jobRegistered) {
      this.pendingControls.push("resume");
      return;
    }
    this.enqueueControl("resume", this.jobId, this.generation);
  }

  cancel(): void {
    if (!this.started || this.settled || !this.jobId) return;
    const jobId = this.jobId;
    this.pendingControls = [];
    if (this.jobRegistered) this.sendCancelBestEffort(jobId);
    this.streamAbort?.abort();
    this.streamAbort = null;
    this.finish({
      status: "cancelled",
      tried: this.lastProgress.tried,
      total: this.lastProgress.total,
      elapsedMs: this.lastProgress.elapsedMs,
      avgSpeed:
        this.lastProgress.elapsedMs > 0
          ? (this.lastProgress.tried / this.lastProgress.elapsedMs) * 1000
          : 0,
    });
  }

  dispose(): void {
    if (this.started && !this.settled && this.jobId && this.jobRegistered) {
      this.sendCancelBestEffort(this.jobId);
    }
    this.streamAbort?.abort();
    this.streamAbort = null;
    this.started = false;
    this.settled = false;
    this.jobRegistered = false;
    this.pendingControls = [];
    this.controlChain = Promise.resolve();
    this.jobId = null;
    this.activeUrl = null;
    this.activeToken = null;
    this.onComplete = null;
    this.generation += 1;
  }

  private finishError(errorMessage: string): void {
    this.finish({
      status: "error",
      tried: this.lastProgress.tried,
      total: this.lastProgress.total,
      elapsedMs: this.lastProgress.elapsedMs,
      avgSpeed: 0,
      errorMessage,
    });
  }

  private finish(result: CrackResult): void {
    if (!this.started || this.settled) return;
    this.settled = true;
    this.streamAbort?.abort();
    this.streamAbort = null;
    const callback = this.onComplete;
    this.onComplete = null;
    callback?.(result);
  }
}
