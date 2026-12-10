import type { CrackProgress, CrackResult } from "../types.ts";
import { estimateAttackKeyspace } from "./generators.ts";
import type {
  RecoveryEngine,
  RecoveryEngineStartOptions,
  RecoveryWorkerInboundMessage,
  RecoveryWorkerOutboundMessage,
} from "./types.ts";

export { verifyCandidate } from "./verify.ts";

export interface BrowserRecoveryEngineOptions {
  /** Factory used to create the recovery worker; injectable for deterministic unit tests. */
  workerFactory?: (url: string | URL, options?: WorkerOptions) => Worker;
  /** Alias accepted by consumers that model worker creation as a factory callback. */
  createWorker?: (url: string | URL, options?: WorkerOptions) => Worker;
  /** Constructor-shaped injection point for tests or non-standard embedding environments. */
  workerConstructor?: new (url: string | URL, options?: WorkerOptions) => Worker;
}

function describeFailure(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback;
}

function initialProgress(total: number): CrackProgress {
  return {
    tried: 0,
    total,
    speed: 0,
    elapsedMs: 0,
    etaSeconds: null,
  };
}

export class BrowserRecoveryEngine implements RecoveryEngine {
  private worker: Worker | null = null;
  private onComplete: ((result: CrackResult) => void) | null = null;
  private lastProgress: CrackProgress | null = null;
  private totalCandidates = 0;
  private started = false;
  private cancelled = false;
  private settled = false;
  private readonly createWorker: () => Worker;

  constructor(options: BrowserRecoveryEngineOptions = {}) {
    this.createWorker = () => {
      const factory = options.workerFactory ?? options.createWorker;
      if (factory) {
        const base = import.meta.url;
        return factory(new URL("./worker.ts", base), { type: "module" });
      }
      if (options.workerConstructor) {
        const base = import.meta.url;
        return new options.workerConstructor(new URL("./worker.ts", base), { type: "module" });
      }
      return new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    };
  }

  start(options: RecoveryEngineStartOptions): void {
    this.dispose();
    this.onComplete = options.onComplete;
    this.lastProgress = initialProgress(0);
    this.totalCandidates = 0;
    this.started = true;
    this.cancelled = false;
    this.settled = false;

    let worker: Worker;
    try {
      const keyspace = options.attack
        ? estimateAttackKeyspace(options.attack)
        : BigInt(options.candidates?.length ?? 0);
      const total = keyspace > BigInt(Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : Number(keyspace);
      const skip = typeof options.skip === "number" && Number.isFinite(options.skip) && options.skip > 0
        ? Math.min(Math.floor(options.skip), total)
        : 0;
      this.lastProgress = { ...initialProgress(total), tried: skip };
      this.totalCandidates = total;
      worker = this.createWorker();
    } catch (error) {
      this.finishError(describeFailure(error, "无法创建浏览器碰撞 Worker。"));
      return;
    }
    this.worker = worker;

    worker.onmessage = (event: MessageEvent<RecoveryWorkerOutboundMessage>) => {
      // A worker can theoretically deliver a completion in the same task as a
      // synchronous verification while cancellation is being processed on the
      // UI thread. Once settled, every late event is irrelevant and must never
      // resurrect the run as “found”.
      if (!this.started || this.settled || this.cancelled || worker !== this.worker) return;
      const message = event.data;
      if (message.type === "progress") {
        this.lastProgress = message.progress;
        options.onProgress(message.progress);
      } else if (message.type === "complete") {
        this.finish(message.result);
      }
    };
    worker.onerror = (event) => {
      if (!this.started || this.settled || worker !== this.worker) return;
      this.finishError(event.message || "浏览器碰撞 Worker 发生未知错误。");
    };
    worker.onmessageerror = () => {
      if (!this.started || this.settled || worker !== this.worker) return;
      this.finishError("浏览器碰撞 Worker 返回了无法反序列化的消息。");
    };

    try {
      worker.postMessage({
        type: "start",
        target: options.target,
        candidates: options.candidates,
        attack: options.attack,
        skip: options.skip,
      });
    } catch (error) {
      this.finishError(describeFailure(error, "无法向浏览器碰撞 Worker 发送启动消息。"));
    }
  }

  pause(): void {
    this.postControlMessage({ type: "pause" });
  }

  resume(): void {
    this.postControlMessage({ type: "resume" });
  }

  cancel(): void {
    if (!this.started || this.settled || this.cancelled) return;
    this.cancelled = true;
    this.settled = true;

    const progress = this.lastProgress ?? initialProgress(this.totalCandidates);
    const result: CrackResult = {
      status: "cancelled",
      tried: progress.tried,
      total: progress.total,
      elapsedMs: progress.elapsedMs,
      avgSpeed: progress.elapsedMs > 0 ? (progress.tried / progress.elapsedMs) * 1000 : 0,
    };
    const callback = this.onComplete;
    this.terminateWorker();
    this.onComplete = null;
    callback?.(result);
  }

  dispose(): void {
    this.terminateWorker();
    this.onComplete = null;
    this.lastProgress = null;
    this.totalCandidates = 0;
    this.started = false;
    this.cancelled = false;
    this.settled = false;
  }

  private postControlMessage(message: RecoveryWorkerInboundMessage): void {
    const worker = this.worker;
    if (!this.started || this.settled || !worker) return;
    try {
      worker.postMessage(message);
    } catch (error) {
      this.finishError(describeFailure(error, "无法向浏览器碰撞 Worker 发送控制消息。"));
    }
  }

  private terminateWorker(): void {
    const worker = this.worker;
    this.worker = null;
    if (!worker) return;
    try {
      worker.terminate();
    } catch {
      // Termination failure must not prevent the UI-side terminal state from
      // being honored; the worker reference is already detached either way.
    }
  }

  private finishError(errorMessage: string): void {
    const progress = this.lastProgress ?? initialProgress(this.totalCandidates);
    this.finish({
      status: "error",
      tried: progress.tried,
      total: progress.total,
      elapsedMs: progress.elapsedMs,
      avgSpeed: progress.elapsedMs > 0 ? (progress.tried / progress.elapsedMs) * 1000 : 0,
      errorMessage,
    });
  }

  private finish(result: CrackResult): void {
    if (!this.started || this.settled) return;
    this.settled = true;
    const callback = this.onComplete;
    this.terminateWorker();
    this.onComplete = null;
    callback?.(result);
  }
}
