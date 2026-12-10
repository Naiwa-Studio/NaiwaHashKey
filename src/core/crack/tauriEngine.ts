import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { UnlistenFn } from "@tauri-apps/api/event";
import type {
  ArchiveHashExtraction,
  AttackSpec,
  CrackProgress,
  CrackResult,
  EngineKind,
  EnginePreference,
  HashcatDeviceInfo,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  LocalHashcatStatus,
} from "../types.ts";
import type { RecoveryEngine, RecoveryEngineStartOptions } from "./types.ts";
import { BrowserRecoveryEngine } from "./browserEngine.ts";
import { estimateAttackKeyspace } from "./generators.ts";
import { RemoteHashcatEngine } from "./remoteEngine.ts";

interface EngineInfoPayload {
  available?: boolean;
  engine?: string;
  source?: string;
  version?: string | null;
  gpuAvailable?: boolean;
  devices?: HashcatDeviceInfo[];
  defaultDeviceMode?: HashcatDeviceMode;
}

interface SidecarProgressPayload {
  jobId?: string;
  tried?: number;
  total?: number;
  speed?: number;
  elapsedMs?: number;
  currentCandidate?: string;
  totalLabel?: string;
  deviceSummary?: string;
}

interface SidecarCompletePayload {
  jobId?: string;
  status?: CrackResult["status"];
  password?: string;
  tried?: number;
  total?: number;
  elapsedMs?: number;
  avgSpeed?: number;
  errorMessage?: string;
}

interface StartHashcatJobPayload {
  jobId: string;
  hashString: string;
  hashcatMode: number;
  attack: AttackSpec;
  deviceMode: HashcatDeviceMode;
  workloadProfile: HashcatWorkloadProfile;
  hwmonTempAbort?: number;
  skip?: number;
  sessionId?: string;
  restoreSession?: boolean;
}

const UNAVAILABLE_LOCAL_STATUS: LocalHashcatStatus = {
  available: false,
  engine: "browser",
  source: "none",
  version: null,
  gpuAvailable: false,
  devices: [],
  defaultDeviceMode: "gpu",
};

let statusCache: LocalHashcatStatus | null = null;
let statusPromise: Promise<LocalHashcatStatus> | null = null;
let nextJobId = 1;

function runningInsideTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function normalizeLocalStatus(info: EngineInfoPayload | null | undefined): LocalHashcatStatus {
  if (!info || info.available !== true) {
    return { ...UNAVAILABLE_LOCAL_STATUS, devices: [] };
  }
  const source = info.source === "sidecar" ? "sidecar" : info.source === "system" ? "system" : "sidecar";
  const engine =
    info.engine === "hashcat-system" || source === "system"
      ? "hashcat-system"
      : "hashcat-sidecar";
  const devices = Array.isArray(info.devices) ? info.devices : [];
  return {
    available: true,
    engine,
    source,
    version: typeof info.version === "string" ? info.version : null,
    gpuAvailable: info.gpuAvailable === true || devices.some((dev) => dev.type === "gpu"),
    devices,
    defaultDeviceMode:
      info.defaultDeviceMode === "auto" || info.defaultDeviceMode === "cpu" || info.defaultDeviceMode === "gpu"
        ? info.defaultDeviceMode
        : "gpu",
  };
}

export function detectLocalHashcatStatus(
  force = false,
  invokeFn: typeof invoke = invoke,
): Promise<LocalHashcatStatus> {
  if (!runningInsideTauri() && invokeFn === invoke) {
    statusCache = { ...UNAVAILABLE_LOCAL_STATUS, devices: [] };
    return Promise.resolve(statusCache);
  }
  if (force) {
    statusCache = null;
    statusPromise = null;
  }
  if (statusCache !== null && invokeFn === invoke) return Promise.resolve(statusCache);
  if (statusPromise !== null && invokeFn === invoke) return statusPromise;

  const pending = invokeFn<EngineInfoPayload>("detect_hashcat_engine")
    .then((info) => {
      const normalized = normalizeLocalStatus(info);
      if (invokeFn === invoke) statusCache = normalized;
      return normalized;
    })
    .catch(() => {
      const fallback = { ...UNAVAILABLE_LOCAL_STATUS, devices: [] };
      if (invokeFn === invoke) statusCache = fallback;
      return fallback;
    })
    .finally(() => {
      if (invokeFn === invoke) statusPromise = null;
    });

  if (invokeFn === invoke) statusPromise = pending;
  return pending;
}

export function detectTauriHashcatAvailability(force = false): Promise<boolean> {
  return detectLocalHashcatStatus(force).then((status) => status.available);
}

export function detectEngineKind(): EngineKind {
  return runningInsideTauri() && statusCache?.available === true ? "tauri-hashcat" : "browser";
}

export function selectRecoveryEngineKind(
  detectedKind: EngineKind,
  hash: Pick<ArchiveHashExtraction, "hashcatExportable" | "hashString"> | null | undefined,
): EngineKind {
  if (
    (detectedKind === "tauri-hashcat" || detectedKind === "remote-hashcat") &&
    hash?.hashcatExportable === true &&
    hash.hashString !== null
  ) {
    return detectedKind;
  }
  return "browser";
}

export interface ResolveRecoveryEngineOptions {
  preference: EnginePreference;
  localAvailable: boolean;
  remoteConnected: boolean;
  remoteHashcatAvailable?: boolean;
  remoteGpuAvailable?: boolean;
  localGpuAvailable?: boolean;
  deviceMode?: HashcatDeviceMode;
  hash: Pick<ArchiveHashExtraction, "hashcatExportable" | "hashString"> | null | undefined;
}

export interface ResolvedRecoveryEngine {
  kind: EngineKind;
  fallbackReason?: string;
}

export function resolveRecoveryEngine(options: ResolveRecoveryEngineOptions): ResolvedRecoveryEngine {
  const {
    preference,
    localAvailable,
    remoteConnected,
    remoteHashcatAvailable = true,
    remoteGpuAvailable,
    localGpuAvailable,
    deviceMode = "gpu",
    hash,
  } = options;
  const exportable = hash?.hashcatExportable === true && hash.hashString !== null;
  const remoteUsable = remoteConnected && remoteHashcatAvailable;
  const remoteSupportsDevice = deviceMode !== "gpu" || remoteGpuAvailable !== false;
  const localSupportsDevice = deviceMode !== "gpu" || localGpuAvailable !== false;

  if (preference === "browser") {
    return { kind: "browser" };
  }

  if (preference === "remote-hashcat") {
    if (!remoteConnected) {
      if (localAvailable && localSupportsDevice && (!hash || exportable)) {
        return {
          kind: "tauri-hashcat",
          fallbackReason: "远程 Linux GPU 节点未连接，已回退到本机 Hashcat 引擎。",
        };
      }
      return {
        kind: "browser",
        fallbackReason: "远程 Linux GPU 节点未连接，当前使用浏览器离线引擎。",
      };
    }
    if (!remoteHashcatAvailable) {
      if (localAvailable && localSupportsDevice && (!hash || exportable)) {
        return {
          kind: "tauri-hashcat",
          fallbackReason: "远程节点未检测到可用 Hashcat，已自动回退到本机 Hashcat 引擎。",
        };
      }
      return {
        kind: "browser",
        fallbackReason: "远程节点未检测到可用 Hashcat，已自动回退到浏览器离线引擎。",
      };
    }
    if (!remoteSupportsDevice) {
      if (localAvailable && localSupportsDevice && (!hash || exportable)) {
        return {
          kind: "tauri-hashcat",
          fallbackReason: "远程节点未检测到可用 GPU（当前为 GPU 模式），已自动回退到本机 GPU 引擎。",
        };
      }
      return {
        kind: "browser",
        fallbackReason: "远程节点未检测到可用 GPU（当前为 GPU 模式）；可在设置中切换为「自动回退 CPU」，当前已回退浏览器离线引擎。",
      };
    }
    if (hash && !exportable) {
      return {
        kind: "browser",
        fallbackReason: "当前压缩包哈希超出 Hashcat 单行导出上限，已自动回退浏览器离线引擎。",
      };
    }
    return { kind: "remote-hashcat" };
  }

  if (preference === "tauri-hashcat") {
    if (!localAvailable) {
      return {
        kind: "browser",
        fallbackReason: "未检测到本机 Hashcat，当前使用浏览器离线引擎。",
      };
    }
    if (!localSupportsDevice) {
      return {
        kind: "browser",
        fallbackReason: "本机未检测到可用 GPU（当前为 GPU 模式）；可在设置中切换为「自动回退 CPU」，当前已回退浏览器离线引擎。",
      };
    }
    if (hash && !exportable) {
      return {
        kind: "browser",
        fallbackReason: "当前压缩包哈希超出 Hashcat 单行导出上限，已自动回退浏览器离线引擎。",
      };
    }
    return { kind: "tauri-hashcat" };
  }

  // preference === "auto": remote GPU -> local Hashcat GPU -> browser
  if (remoteUsable && remoteSupportsDevice) {
    if (hash && !exportable) {
      return {
        kind: "browser",
        fallbackReason: "当前压缩包哈希超出 Hashcat 单行导出上限，已自动回退浏览器离线引擎。",
      };
    }
    return { kind: "remote-hashcat" };
  }

  if (localAvailable && localSupportsDevice) {
    if (hash && !exportable) {
      return {
        kind: "browser",
        fallbackReason: "当前压缩包哈希超出 Hashcat 单行导出上限，已自动回退浏览器离线引擎。",
      };
    }
    if (remoteConnected && !remoteHashcatAvailable) {
      return {
        kind: "tauri-hashcat",
        fallbackReason: "远程节点未检测到可用 Hashcat，已自动回退到本机 Hashcat 引擎。",
      };
    }
    if (remoteConnected && !remoteSupportsDevice) {
      return {
        kind: "tauri-hashcat",
        fallbackReason: "远程节点未检测到可用 GPU（当前为 GPU 模式），已自动回退到本机 GPU 引擎。",
      };
    }
    return { kind: "tauri-hashcat" };
  }

  if (remoteConnected && !remoteHashcatAvailable) {
    return {
      kind: "browser",
      fallbackReason: "远程节点未检测到可用 Hashcat，当前已自动回退浏览器离线引擎。",
    };
  }
  if (remoteConnected && !remoteSupportsDevice) {
    return {
      kind: "browser",
      fallbackReason: "远程节点未检测到可用 GPU（当前为 GPU 模式）；可在设置中切换为「自动回退 CPU」，当前已回退浏览器离线引擎。",
    };
  }
  if (localAvailable && !localSupportsDevice) {
    return {
      kind: "browser",
      fallbackReason: "本机未检测到可用 GPU（当前为 GPU 模式）；可在设置中切换为「自动回退 CPU」，当前已回退浏览器离线引擎。",
    };
  }

  return { kind: "browser" };
}

function initialProgress(total: number): CrackProgress {
  return { tried: 0, total, speed: 0, elapsedMs: 0, etaSeconds: null };
}

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback;
}

function makeJobId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `hashcat-job-${Date.now().toString(36)}-${nextJobId++}`;
}

export interface TauriHashcatEngineOptions {
  invokeFn?: typeof invoke;
  listenFn?: typeof listen;
}

export class TauriHashcatEngine implements RecoveryEngine {
  private started = false;
  private settled = false;
  private jobRegistered = false;
  private pendingControls: Array<"pause_hashcat_job" | "resume_hashcat_job"> = [];
  private controlChain: Promise<void> = Promise.resolve();
  private jobId: string | null = null;
  private unlisten: UnlistenFn[] = [];
  private generation = 0;
  private onComplete: ((result: CrackResult) => void) | null = null;
  private lastProgress = initialProgress(0);
  private readonly invokeFn: typeof invoke;
  private readonly listenFn: typeof listen;

  constructor(options: TauriHashcatEngineOptions = {}) {
    this.invokeFn = options.invokeFn ?? invoke;
    this.listenFn = options.listenFn ?? listen;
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
    this.jobId = makeJobId();
    void this.startInternal(options, this.jobId, generation);
  }

  private isCurrentRun(generation: number, jobId: string): boolean {
    return this.started && !this.settled && this.generation === generation && this.jobId === jobId;
  }

  private async startInternal(options: RecoveryEngineStartOptions, jobId: string, generation: number): Promise<void> {
    let total = options.candidates?.length ?? 0;
    try {
      if (!options.hashString) throw new Error("桌面 Hashcat 碰撞缺少可导出的哈希字符串。");
      if (!Number.isInteger(options.hashcatMode) || (options.hashcatMode ?? 0) <= 0) {
        throw new Error("桌面 Hashcat 碰撞缺少有效的 hashcat 模式编号。");
      }
      if (!options.attack) throw new Error("桌面 Hashcat 碰撞缺少攻击模式配置。");
      const keyspace = estimateAttackKeyspace(options.attack);
      total = keyspace > BigInt(Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : Number(keyspace);
    } catch (error) {
      if (this.isCurrentRun(generation, jobId)) this.finishError(errorText(error, "Hashcat 任务参数无效。"));
      return;
    }
    this.lastProgress = initialProgress(total);

    try {
      const unlistenProgress = await this.listenFn<SidecarProgressPayload>("hashcat-progress", (event) => {
        if (!this.isCurrentRun(generation, jobId) || event.payload?.jobId !== jobId) return;
        const p = event.payload;
        const progress: CrackProgress = {
          tried: p.tried ?? 0,
          total: p.total ?? total,
          speed: p.speed ?? 0,
          elapsedMs: p.elapsedMs ?? 0,
          etaSeconds: p.speed && p.total ? Math.max(0, ((p.total ?? 0) - (p.tried ?? 0)) / p.speed) : null,
          currentCandidate: p.currentCandidate,
          totalLabel: p.totalLabel,
          deviceSummary: p.deviceSummary,
        };
        this.lastProgress = progress;
        options.onProgress(progress);
      });
      if (!this.isCurrentRun(generation, jobId)) {
        unlistenProgress();
        return;
      }
      this.unlisten.push(unlistenProgress);
      const unlistenComplete = await this.listenFn<SidecarCompletePayload>("hashcat-complete", (event) => {
        if (!this.isCurrentRun(generation, jobId) || event.payload?.jobId !== jobId) return;
        const p = event.payload;
        this.finish({
          status: p.status ?? "error",
          password: p.password,
          tried: p.tried ?? this.lastProgress.tried,
          total: p.total ?? this.lastProgress.total,
          elapsedMs: p.elapsedMs ?? this.lastProgress.elapsedMs,
          avgSpeed: p.avgSpeed ?? 0,
          errorMessage: p.errorMessage,
        });
      });
      if (!this.isCurrentRun(generation, jobId)) {
        unlistenComplete();
        return;
      }
      this.unlisten.push(unlistenComplete);
    } catch (error) {
      if (this.isCurrentRun(generation, jobId)) this.finishError(errorText(error, "无法订阅 Hashcat 事件。"));
      return;
    }

    const payload: StartHashcatJobPayload = {
      jobId,
      hashString: options.hashString!,
      hashcatMode: options.hashcatMode!,
      attack: options.attack!,
      deviceMode: options.deviceMode ?? "gpu",
      workloadProfile: options.workloadProfile ?? 3,
      ...(options.hwmonTempAbort !== undefined ? { hwmonTempAbort: options.hwmonTempAbort } : {}),
      ...(options.skip && options.skip > 0 ? { skip: Math.floor(options.skip) } : {}),
      ...(options.sessionId ? { sessionId: options.sessionId } : {}),
      ...(options.restoreSession ? { restoreSession: true } : {}),
    };
    try {
      await this.invokeFn("start_hashcat_job", { ...payload });
      if (!this.isCurrentRun(generation, jobId)) {
        // Compensating cancel if the run was cancelled or disposed while start_hashcat_job was in flight.
        void this.invokeFn("cancel_hashcat_job", { jobId }).catch(() => undefined);
        return;
      }
      this.jobRegistered = true;
      if (this.pendingControls.length > 0) {
        const queued = this.pendingControls.splice(0, this.pendingControls.length);
        for (const cmd of queued) {
          this.enqueueControl(cmd, jobId, generation);
        }
      }
    } catch (error) {
      if (this.isCurrentRun(generation, jobId)) this.finishError(errorText(error, "Hashcat 启动失败。"));
    }
  }

  private enqueueControl(
    command: "pause_hashcat_job" | "resume_hashcat_job",
    jobId: string,
    generation: number,
  ): void {
    this.controlChain = this.controlChain.then(async () => {
      if (!this.isCurrentRun(generation, jobId)) return;
      try {
        await this.invokeFn(command, { jobId });
      } catch (error) {
        this.failControlCommand(command, jobId, generation, error);
      }
    });
  }

  private failControlCommand(
    command: "pause_hashcat_job" | "resume_hashcat_job",
    jobId: string,
    generation: number,
    error: unknown,
  ): void {
    if (!this.isCurrentRun(generation, jobId)) return;
    void this.invokeFn("cancel_hashcat_job", { jobId }).catch(() => undefined);
    this.finishError(
      errorText(error, command === "pause_hashcat_job" ? "无法暂停 Hashcat 任务。" : "无法恢复 Hashcat 任务。"),
    );
  }

  pause(): void {
    if (!this.started || this.settled || !this.jobId) return;
    if (!this.jobRegistered) {
      this.pendingControls.push("pause_hashcat_job");
      return;
    }
    this.enqueueControl("pause_hashcat_job", this.jobId, this.generation);
  }

  resume(): void {
    if (!this.started || this.settled || !this.jobId) return;
    if (!this.jobRegistered) {
      this.pendingControls.push("resume_hashcat_job");
      return;
    }
    this.enqueueControl("resume_hashcat_job", this.jobId, this.generation);
  }

  cancel(): void {
    if (!this.started || this.settled || !this.jobId) return;
    const jobId = this.jobId;
    this.pendingControls = [];
    void this.invokeFn("cancel_hashcat_job", { jobId }).catch(() => undefined);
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
    if (this.started && !this.settled && this.jobId) {
      void this.invokeFn("cancel_hashcat_job", { jobId: this.jobId }).catch(() => undefined);
    }
    this.started = false;
    this.settled = false;
    this.jobRegistered = false;
    this.pendingControls = [];
    this.controlChain = Promise.resolve();
    this.jobId = null;
    this.onComplete = null;
    this.generation += 1;
    const listeners = this.unlisten;
    this.unlisten = [];
    for (const unlisten of listeners) unlisten();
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
    const callback = this.onComplete;
    this.onComplete = null;
    const listeners = this.unlisten;
    this.unlisten = [];
    for (const unlisten of listeners) unlisten();
    callback?.(result);
  }
}

export function createRecoveryEngine(kind: EngineKind = detectEngineKind()): { kind: EngineKind; engine: RecoveryEngine } {
  if (kind === "remote-hashcat") {
    return { kind, engine: new RemoteHashcatEngine() };
  }
  return { kind, engine: kind === "tauri-hashcat" ? new TauriHashcatEngine() : new BrowserRecoveryEngine() };
}
