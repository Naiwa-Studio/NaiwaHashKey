import assert from "node:assert/strict";
import test from "node:test";
import { BrowserRecoveryEngine } from "../src/core/crack/browserEngine.ts";
import type { RecoveryWorkerOutboundMessage } from "../src/core/crack/types.ts";
import type { CrackProgress, CrackResult, ZipCrackTarget } from "../src/core/types.ts";

function dummyTarget(): ZipCrackTarget {
  return {
    kind: "zipCrypto",
    entryName: "secret.txt",
    compressionMethod: 0,
    compressedSize: 12,
    uncompressedSize: 0,
    crc32: 0,
    checkByte: 0,
    usesModTimeCheck: false,
    dosModTime: 0,
    encryptedData: new Uint8Array(12),
  };
}

class FakeWorker {
  onmessage: ((event: MessageEvent<RecoveryWorkerOutboundMessage>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: ((event: MessageEvent) => void) | null = null;
  terminateCount = 0;
  postedMessages: unknown[] = [];
  throwOnPost: Error | null = null;
  synchronousFoundOnStart: CrackResult | null = null;

  postMessage(message: unknown): void {
    if (this.throwOnPost) throw this.throwOnPost;
    this.postedMessages.push(message);
    if (
      this.synchronousFoundOnStart &&
      typeof message === "object" &&
      message !== null &&
      (message as { type?: string }).type === "start"
    ) {
      this.emitProgress({ tried: 3, total: 10, speed: 150, elapsedMs: 20, etaSeconds: 1 });
      this.emitComplete(this.synchronousFoundOnStart);
    }
  }

  terminate(): void {
    this.terminateCount += 1;
  }

  emitProgress(progress: CrackProgress): void {
    this.onmessage?.({ data: { type: "progress", progress } } as MessageEvent<RecoveryWorkerOutboundMessage>);
  }

  emitComplete(result: CrackResult): void {
    this.onmessage?.({ data: { type: "complete", result } } as MessageEvent<RecoveryWorkerOutboundMessage>);
  }

  emitError(message: string): void {
    this.onerror?.({ message } as ErrorEvent);
  }

  emitMessageError(): void {
    this.onmessageerror?.({} as MessageEvent);
  }
}

function asWorker(worker: FakeWorker): Worker {
  return worker as unknown as Worker;
}

function startOptions(onComplete: (result: CrackResult) => void, onProgress: (progress: CrackProgress) => void = () => undefined) {
  return {
    target: dummyTarget(),
    candidates: ["one", "two"],
    onProgress,
    onComplete,
  };
}

test("cancel settles immediately, terminates the worker, and a synchronous late found cannot overwrite it", () => {
  const worker = new FakeWorker();
  worker.synchronousFoundOnStart = {
    status: "found",
    password: "must-never-win",
    tried: 4,
    total: 10,
    elapsedMs: 20,
    avgSpeed: 200,
  };
  let engine!: BrowserRecoveryEngine;
  engine = new BrowserRecoveryEngine({ workerFactory: () => asWorker(worker) });
  const completions: CrackResult[] = [];

  engine.start(startOptions(
    (result) => completions.push(result),
    () => engine.cancel(),
  ));

  assert.equal(worker.terminateCount, 1);
  assert.equal(completions.length, 1);
  assert.equal(completions[0].status, "cancelled");
  assert.equal(completions[0].tried, 3);
  assert.equal(completions[0].total, 10);
  assert.equal(completions[0].elapsedMs, 20);
  assert.equal(completions[0].avgSpeed, 150);
  assert.equal(completions[0].password, undefined);

  // Even if the mock synchronously re-delivers terminal or error events after
  // cancellation, the settled engine must remain permanently closed.
  worker.emitComplete({
    status: "found",
    password: "late-found",
    tried: 4,
    total: 10,
    elapsedMs: 20,
    avgSpeed: 200,
  });
  worker.emitError("late worker error");
  worker.emitMessageError();
  assert.equal(completions.length, 1);
  assert.equal(completions[0].status, "cancelled");
});

test("cancel before start or after a terminal result is a no-op", () => {
  const worker = new FakeWorker();
  const engine = new BrowserRecoveryEngine({ workerFactory: () => asWorker(worker) });
  const completions: CrackResult[] = [];
  engine.cancel();
  assert.equal(completions.length, 0);

  engine.start(startOptions((result) => completions.push(result)));
  worker.emitComplete({ status: "exhausted", tried: 2, total: 2, elapsedMs: 4, avgSpeed: 500 });
  assert.equal(completions.length, 1);
  engine.cancel();
  assert.equal(completions.length, 1);
  assert.equal(worker.terminateCount, 1);
});

test("worker constructor failure resolves as an error completion instead of sticking active", () => {
  const engine = new BrowserRecoveryEngine({
    workerFactory: () => {
      throw new Error("constructor boom");
    },
  });
  const completions: CrackResult[] = [];
  engine.start(startOptions((result) => completions.push(result)));
  assert.equal(completions.length, 1);
  assert.equal(completions[0].status, "error");
  assert.match(completions[0].errorMessage ?? "", /constructor boom/);
  assert.equal(completions[0].tried, 0);
  assert.equal(completions[0].total, 2);
  engine.cancel();
  assert.equal(completions.length, 1);
});

test("initial worker postMessage failure resolves as an error completion", () => {
  const worker = new FakeWorker();
  worker.throwOnPost = new Error("postMessage boom");
  const engine = new BrowserRecoveryEngine({ workerFactory: () => asWorker(worker) });
  const completions: CrackResult[] = [];
  engine.start(startOptions((result) => completions.push(result)));
  assert.equal(completions.length, 1);
  assert.equal(completions[0].status, "error");
  assert.match(completions[0].errorMessage ?? "", /postMessage boom/);
  assert.equal(worker.terminateCount, 1);
});

test("worker onerror resolves as an error completion and ignores later events", () => {
  const worker = new FakeWorker();
  const engine = new BrowserRecoveryEngine({ workerFactory: () => asWorker(worker) });
  const completions: CrackResult[] = [];
  engine.start(startOptions((result) => completions.push(result)));
  worker.emitError("worker exploded");
  assert.equal(completions.length, 1);
  assert.equal(completions[0].status, "error");
  assert.match(completions[0].errorMessage ?? "", /worker exploded/);
  worker.emitComplete({ status: "found", password: "late", tried: 1, total: 2, elapsedMs: 1, avgSpeed: 1000 });
  assert.equal(completions.length, 1);
});

test("worker onmessageerror resolves as an error completion", () => {
  const worker = new FakeWorker();
  const engine = new BrowserRecoveryEngine({ workerFactory: () => asWorker(worker) });
  const completions: CrackResult[] = [];
  engine.start(startOptions((result) => completions.push(result)));
  worker.emitMessageError();
  assert.equal(completions.length, 1);
  assert.equal(completions[0].status, "error");
  assert.match(completions[0].errorMessage ?? "", /反序列化|message/i);
  assert.equal(worker.terminateCount, 1);
});

test("pause and resume control postMessage failures resolve synchronously as error completions", () => {
  const pauseWorker = new FakeWorker();
  const pauseEngine = new BrowserRecoveryEngine({ workerFactory: () => asWorker(pauseWorker) });
  const pauseCompletions: CrackResult[] = [];
  pauseEngine.start(startOptions((result) => pauseCompletions.push(result)));
  pauseWorker.throwOnPost = new Error("pause failed");
  pauseEngine.pause();
  assert.equal(pauseCompletions.length, 1);
  assert.equal(pauseCompletions[0].status, "error");
  assert.match(pauseCompletions[0].errorMessage ?? "", /pause failed/);
  assert.equal(pauseWorker.terminateCount, 1);

  const resumeWorker = new FakeWorker();
  const resumeEngine = new BrowserRecoveryEngine({ workerFactory: () => asWorker(resumeWorker) });
  const resumeCompletions: CrackResult[] = [];
  resumeEngine.start(startOptions((result) => resumeCompletions.push(result)));
  resumeEngine.pause();
  resumeWorker.throwOnPost = new Error("resume failed");
  resumeEngine.resume();
  assert.equal(resumeCompletions.length, 1);
  assert.equal(resumeCompletions[0].status, "error");
  assert.match(resumeCompletions[0].errorMessage ?? "", /resume failed/);
  assert.equal(resumeWorker.terminateCount, 1);
});

test("malformed attack specification resolves as terminal error instead of throwing synchronously", () => {
  const worker = new FakeWorker();
  const engine = new BrowserRecoveryEngine({ workerFactory: () => asWorker(worker) });
  const completions: CrackResult[] = [];
  assert.doesNotThrow(() => engine.start({
    ...startOptions((result) => completions.push(result)),
    attack: {
      mode: "bruteforce",
      config: { digits: true, lower: false, upper: false, symbols: false, customChars: "", minLength: 0, maxLength: 2 },
    },
  }));
  assert.equal(completions.length, 1);
  assert.equal(completions[0].status, "error");
  assert.match(completions[0].errorMessage ?? "", /长度|暴力/);
});
