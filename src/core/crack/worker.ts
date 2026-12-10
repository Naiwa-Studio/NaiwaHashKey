import type { CrackProgress, CrackResult } from "../types.ts";
import type { RecoveryWorkerInboundMessage, RecoveryWorkerOutboundMessage } from "./types.ts";
import { estimateAttackKeyspace, iterateAttackCandidates } from "./generators.ts";
import { verifyCandidate } from "./verify.ts";

const PROGRESS_INTERVAL_MS = 100;
const YIELD_INTERVAL_MS = 30;

type WorkerState = "idle" | "running" | "paused" | "cancelled" | "finished";

interface WorkerScope {
  onmessage: ((event: MessageEvent<RecoveryWorkerInboundMessage>) => void) | null;
  postMessage(message: RecoveryWorkerOutboundMessage): void;
}

const scope = self as unknown as WorkerScope;

let state: WorkerState = "idle";
let wakeUp: (() => void) | null = null;
let reportCurrentProgress: ((force?: boolean) => void) | null = null;
let startedAt = 0;
let pausedAt = 0;
let pausedMs = 0;
let terminalAt = 0;

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function elapsedMs(): number {
  const end = state === "paused" ? pausedAt : (terminalAt > 0 ? terminalAt : now());
  return Math.max(0, end - startedAt - pausedMs);
}

async function waitWhilePaused(): Promise<void> {
  while (state === "paused") {
    await new Promise<void>((resolve) => {
      wakeUp = resolve;
    });
    wakeUp = null;
  }
}

function releasePausedWaiter(): void {
  const wake = wakeUp;
  wakeUp = null;
  wake?.();
}

function finishPausePeriod(): void {
  if (state === "paused") pausedMs += now() - pausedAt;
}

type StartMessage = Extract<RecoveryWorkerInboundMessage, { type: "start" }>;

function currentState(): WorkerState {
  return state;
}

async function runBatch(message: StartMessage): Promise<void> {
  const { target: crackTarget, candidates } = message;
  const attack = message.attack ?? (candidates ? { mode: "dictionary" as const, candidates } : undefined);
  if (!attack) { complete("error", undefined, "未提供候选密码或攻击模式。"); return; }
  const initialSkip = typeof message.skip === "number" && Number.isFinite(message.skip) && message.skip > 0
    ? Math.floor(message.skip)
    : 0;
  let total = 0;
  let totalLabel = "0";
  let tried = initialSkip;
  let lastProgressElapsed = 0;
  let lastProgressTried = initialSkip;
  let lastSpeed = 0;

  function currentProgress(force = false): CrackProgress {
    const elapsed = elapsedMs();
    const paused = state === "paused";
    if (!paused) {
      const deltaMs = elapsed - lastProgressElapsed;
      if (deltaMs > 0) {
        lastSpeed = ((tried - lastProgressTried) / deltaMs) * 1000;
      } else if (!force) {
        lastSpeed = 0;
      }
    }
    lastProgressElapsed = elapsed;
    lastProgressTried = tried;
    const speed = paused ? 0 : lastSpeed;
    return {
      tried,
      total,
      speed,
      elapsedMs: elapsed,
      etaSeconds: !paused && speed > 0 ? Math.max(0, (total - tried) / speed) : null,
      totalLabel,
    };
  }

  function postProgress(force = false): void {
    scope.postMessage({ type: "progress", progress: currentProgress(force) });
  }

  reportCurrentProgress = postProgress;

  function complete(requestedStatus: CrackResult["status"], password?: string, errorMessage?: string): void {
    if (state === "finished") return;
    // Cancellation is terminal and wins every race, including a verification
    // promise that resolves as a match only after the user pressed cancel.
    const status = state === "cancelled" ? "cancelled" : requestedStatus;
    if (terminalAt === 0) terminalAt = now();
    state = "finished";
    reportCurrentProgress = null;
    const elapsed = elapsedMs();
    const sessionTried = Math.max(0, tried - initialSkip);
    scope.postMessage({
      type: "complete",
      result: {
        status,
        password: status === "found" ? password : undefined,
        tried,
        total,
        elapsedMs: elapsed,
        avgSpeed: elapsed > 0 ? (sessionTried / elapsed) * 1000 : 0,
        errorMessage: status === "error" ? errorMessage : undefined,
      },
    });
  }

  startedAt = now();
  pausedAt = 0;
  pausedMs = 0;
  terminalAt = 0;
  state = "running";

  try {
    const keyspace = estimateAttackKeyspace(attack);
    total = keyspace > BigInt(Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : Number(keyspace);
    tried = Math.min(initialSkip, total);
    lastProgressTried = tried;
    totalLabel = keyspace > 999_999_999n ? `${keyspace.toString()[0]}.${keyspace.toString().slice(1,3)}×10^${keyspace.toString().length-1}` : new Intl.NumberFormat("zh-CN").format(Number(keyspace));
    postProgress(true);
    let lastYield = now();
    let lastProgressPost = now();

    for (const candidate of iterateAttackCandidates(attack, BigInt(tried))) {
      await waitWhilePaused();
      if (currentState() === "cancelled") {
        complete("cancelled");
        return;
      }

      let matched = false;
      try {
        matched = await verifyCandidate(crackTarget, candidate);
      } catch (error) {
        if (currentState() === "cancelled") complete("cancelled");
        else complete("error", undefined, error instanceof Error ? error.message : String(error));
        return;
      }

      // verifyCandidate is asynchronous for WinZip AES. A cancel message can
      // therefore be delivered while it is in flight; check cancellation before
      // looking at the match bit so a late positive can never become “found”.
      if (currentState() === "cancelled") {
        complete("cancelled");
        return;
      }

      const current = now();
      tried += 1;
      if (current - lastProgressPost >= PROGRESS_INTERVAL_MS) {
        const progress = currentProgress();
        progress.currentCandidate = candidate;
        scope.postMessage({ type: "progress", progress });
        lastProgressPost = current;
      }
      if (matched) {
        postProgress(true);
        complete("found", candidate);
        return;
      }

      if (current - lastYield >= YIELD_INTERVAL_MS) {
        await sleep(0);
        lastYield = now();
      }
    }

    postProgress(true);
    complete(currentState() === "cancelled" ? "cancelled" : "exhausted");
  } catch (error) {
    if (currentState() === "cancelled") complete("cancelled");
    else complete("error", undefined, error instanceof Error ? error.message : String(error));
  }
}

scope.onmessage = (event) => {
  const message = event.data;
  if (message.type === "start") {
    if (state !== "idle") return;
    void runBatch(message);
    return;
  }
  if (message.type === "pause" && state === "running") {
    pausedAt = now();
    state = "paused";
    // Do not wait for the next batch boundary: consumers should immediately
    // render a paused run as zero throughput rather than a stale positive rate.
    reportCurrentProgress?.(true);
    return;
  }
  if (message.type === "resume" && state === "paused") {
    finishPausePeriod();
    state = "running";
    releasePausedWaiter();
    return;
  }
  if (message.type === "cancel" && (state === "running" || state === "paused")) {
    finishPausePeriod();
    terminalAt = now();
    state = "cancelled";
    releasePausedWaiter();
  }
};
