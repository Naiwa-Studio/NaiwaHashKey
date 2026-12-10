import { sevenZipKey } from "./sevenZip.ts";
import type { SevenZipKeyTableEntry, SevenZipTableBuildProgress } from "./sevenZipKeyTable.ts";

type InboundMsg =
  | {
      type: "build";
      passwords: string[];
      numCyclesPower: number;
      salt: Uint8Array;
    }
  | { type: "cancel" };

type OutboundMsg =
  | { type: "chunk"; entries: SevenZipKeyTableEntry[] }
  | { type: "progress"; progress: SevenZipTableBuildProgress }
  | { type: "complete"; cancelled: boolean; elapsedMs: number }
  | { type: "error"; message: string };

interface WorkerGlobal {
  onmessage: ((event: MessageEvent<InboundMsg>) => void) | null;
  postMessage(msg: OutboundMsg): void;
}

const scope = self as unknown as WorkerGlobal;
let cancelled = false;

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runBuild(passwords: string[], numCyclesPower: number, salt: Uint8Array): Promise<void> {
  cancelled = false;
  const total = passwords.length;
  const startedAt = now();
  let lastProgressAt = startedAt;
  let lastYieldAt = startedAt;
  let batch: SevenZipKeyTableEntry[] = [];

  scope.postMessage({
    type: "progress",
    progress: {
      done: 0,
      total,
      speed: 0,
      elapsedMs: 0,
      etaSeconds: null,
    },
  });

  try {
    for (let i = 0; i < total; i += 1) {
      if (cancelled) {
        if (batch.length > 0) {
          scope.postMessage({ type: "chunk", entries: batch });
          batch = [];
        }
        scope.postMessage({
          type: "complete",
          cancelled: true,
          elapsedMs: now() - startedAt,
        });
        return;
      }

      const password = passwords[i];
      const key = sevenZipKey(password, salt, numCyclesPower);
      batch.push({ password, key });

      const current = now();
      const done = i + 1;
      if (batch.length >= 64 || done === total) {
        scope.postMessage({ type: "chunk", entries: batch });
        batch = [];
      }

      if (current - lastProgressAt >= 120 || done === total) {
        const elapsed = Math.max(1, current - startedAt);
        const speed = (done / elapsed) * 1000;
        scope.postMessage({
          type: "progress",
          progress: {
            done,
            total,
            speed,
            elapsedMs: elapsed,
            etaSeconds: speed > 0 ? Math.max(0, (total - done) / speed) : null,
            currentPassword: password,
          },
        });
        lastProgressAt = current;
      }

      if (current - lastYieldAt >= 20) {
        await sleep(0);
        lastYieldAt = now();
      }
    }

    scope.postMessage({
      type: "complete",
      cancelled: false,
      elapsedMs: now() - startedAt,
    });
  } catch (err) {
    scope.postMessage({
      type: "error",
      message: err instanceof Error ? err.message : String(err),
    });
  }
}

scope.onmessage = (event) => {
  const msg = event.data;
  if (msg.type === "cancel") {
    cancelled = true;
    return;
  }
  if (msg.type === "build") {
    void runBuild(msg.passwords, msg.numCyclesPower, new Uint8Array(msg.salt));
  }
};
