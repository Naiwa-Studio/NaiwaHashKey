import assert from "node:assert/strict";
import test from "node:test";
import {
  detectLocalHashcatStatus,
  resolveRecoveryEngine,
  selectRecoveryEngineKind,
  TauriHashcatEngine,
} from "../src/core/crack/tauriEngine.ts";
import type { CrackProgress, CrackResult, ZipCrackTarget } from "../src/core/types.ts";

function target(): ZipCrackTarget {
  return {
    kind: "zipCrypto",
    entryName: "secret.txt",
    compressionMethod: 0,
    compressedSize: 12,
    uncompressedSize: 1,
    crc32: 0,
    checkByte: 0,
    usesModTimeCheck: false,
    dosModTime: 0,
    encryptedData: new Uint8Array(12),
  };
}

function startOptions(onComplete: (result: CrackResult) => void) {
  return {
    target: target(),
    attack: { mode: "dictionary" as const, candidates: ["wrong"] },
    hashString: "$zip2$test$/zip2$",
    hashcatMode: 13600,
    onProgress: () => undefined,
    onComplete,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function asTauriOptions(invokeFn: unknown, listenFn: unknown) {
  return { invokeFn, listenFn } as ConstructorParameters<typeof TauriHashcatEngine>[0];
}

test("non-exportable hash targets select the browser recovery engine even when Hashcat is available", () => {
  assert.equal(selectRecoveryEngineKind("tauri-hashcat", { hashcatExportable: true, hashString: "$zip2$x$" }), "tauri-hashcat");
  assert.equal(selectRecoveryEngineKind("tauri-hashcat", { hashcatExportable: false, hashString: "$zip2$x$" }), "browser");
  assert.equal(selectRecoveryEngineKind("tauri-hashcat", { hashcatExportable: true, hashString: null }), "browser");
  assert.equal(selectRecoveryEngineKind("tauri-hashcat", null), "browser");
  assert.equal(selectRecoveryEngineKind("browser", { hashcatExportable: true, hashString: "$zip2$x$" }), "browser");
});

test("Tauri pause and resume IPC failures settle as terminal errors instead of being swallowed", async () => {
  for (const command of ["pause_hashcat_job", "resume_hashcat_job"] as const) {
    const invocations: string[] = [];
    const invokeFn = async (cmd: string) => {
      invocations.push(cmd);
      if (cmd === command) throw new Error(`${command} exploded`);
      return undefined;
    };
    const listenFn = async () => () => undefined;
    const engine = new TauriHashcatEngine(asTauriOptions(invokeFn, listenFn));
    const completions: CrackResult[] = [];
    engine.start(startOptions((result) => completions.push(result)));
    await sleep(5);
    assert.equal(invocations.includes("start_hashcat_job"), true);

    if (command === "pause_hashcat_job") engine.pause();
    else engine.resume();
    await sleep(5);

    assert.equal(completions.length, 1);
    assert.equal(completions[0].status, "error");
    assert.match(completions[0].errorMessage ?? "", /exploded/);
    assert.equal(invocations.includes("cancel_hashcat_job"), true);
  }
});

test("a late listener failure from an old generation never settles a newer run", async () => {
  let rejectOldCompleteListener: ((error: Error) => void) | null = null;
  let completeListenCount = 0;
  const listenFn = async (eventName: string) => {
    if (eventName === "hashcat-complete") {
      completeListenCount += 1;
      if (completeListenCount === 1) {
        return await new Promise<() => void>((_resolve, reject) => {
          rejectOldCompleteListener = reject;
        });
      }
    }
    return () => undefined;
  };
  const invokeFn = async () => undefined;
  const engine = new TauriHashcatEngine(asTauriOptions(invokeFn, listenFn));
  const firstCompletions: CrackResult[] = [];
  const secondCompletions: CrackResult[] = [];

  engine.start(startOptions((result) => firstCompletions.push(result)));
  await sleep(5);
  engine.start(startOptions((result) => secondCompletions.push(result)));
  await sleep(5);
  rejectOldCompleteListener?.(new Error("late listener failure"));
  await sleep(5);

  assert.equal(firstCompletions.length, 0);
  assert.equal(secondCompletions.length, 0);
  assert.equal(completeListenCount >= 2, true);
});

test("resolveRecoveryEngine prioritizes remote GPU -> local Hashcat -> browser and falls back on non-exportable hashes", () => {
  const exportable = { hashcatExportable: true, hashString: "$zip2$x$" };
  const nonExportable = { hashcatExportable: false, hashString: null };

  assert.equal(
    resolveRecoveryEngine({ preference: "auto", localAvailable: true, remoteConnected: true, hash: exportable }).kind,
    "remote-hashcat",
  );
  assert.equal(
    resolveRecoveryEngine({ preference: "auto", localAvailable: true, remoteConnected: false, hash: exportable }).kind,
    "tauri-hashcat",
  );
  assert.equal(
    resolveRecoveryEngine({ preference: "auto", localAvailable: false, remoteConnected: false, hash: exportable }).kind,
    "browser",
  );
  const nonExportFallback = resolveRecoveryEngine({
    preference: "auto",
    localAvailable: true,
    remoteConnected: true,
    hash: nonExportable,
  });
  assert.equal(nonExportFallback.kind, "browser");
  assert.match(nonExportFallback.fallbackReason ?? "", /单行导出上限/);

  const remoteDisconnectedFallback = resolveRecoveryEngine({
    preference: "remote-hashcat",
    localAvailable: true,
    remoteConnected: false,
    hash: exportable,
  });
  assert.equal(remoteDisconnectedFallback.kind, "tauri-hashcat");
  assert.match(remoteDisconnectedFallback.fallbackReason ?? "", /未连接/);
});

test("TauriHashcatEngine defaults to GPU mode (-D 2 -w 3) and forwards deviceSummary telemetry", async () => {
  let startPayload: Record<string, unknown> | null = null;
  let progressHandler: ((event: { payload: Record<string, unknown> }) => void) | null = null;
  const invokeFn = async (cmd: string, payload?: Record<string, unknown>) => {
    if (cmd === "start_hashcat_job") startPayload = payload ?? null;
    return undefined;
  };
  const listenFn = async (eventName: string, handler: (event: { payload: Record<string, unknown> }) => void) => {
    if (eventName === "hashcat-progress") progressHandler = handler;
    return () => undefined;
  };
  const engine = new TauriHashcatEngine(asTauriOptions(invokeFn, listenFn));
  const progressEvents: CrackProgress[] = [];
  engine.start({
    ...startOptions(() => undefined),
    onProgress: (p) => progressEvents.push(p),
  });
  await sleep(10);
  assert.ok(startPayload);
  assert.equal(startPayload.deviceMode, "gpu");
  assert.equal(startPayload.workloadProfile, 3);
  progressHandler?.({
    payload: {
      jobId: startPayload.jobId,
      tried: 50,
      total: 100,
      speed: 500000,
      elapsedMs: 100,
      deviceSummary: "NVIDIA RTX 4090 (99% · 65°C)",
    },
  });
  assert.equal(progressEvents.length, 1);
  assert.equal(progressEvents[0].deviceSummary, "NVIDIA RTX 4090 (99% · 65°C)");
  engine.dispose();
});

test("detectLocalHashcatStatus normalizes sidecar and system GPU device payloads", async () => {
  const status = await detectLocalHashcatStatus(true, (async () => ({
    available: true,
    engine: "hashcat-system",
    source: "system",
    version: "v6.2.6",
    gpuAvailable: true,
    devices: [{ id: 1, name: "NVIDIA GeForce RTX 4070", type: "gpu" }],
    defaultDeviceMode: "gpu",
  })) as never);
  assert.equal(status.available, true);
  assert.equal(status.source, "system");
  assert.equal(status.gpuAvailable, true);
  assert.equal(status.defaultDeviceMode, "gpu");
  assert.equal(status.devices[0]?.name, "NVIDIA GeForce RTX 4070");
});

test("resolveRecoveryEngine refuses remote nodes missing hashcat or GPU when GPU mode is active", () => {
  const exportable = { hashcatExportable: true, hashString: "$zip2$x$" };
  const missingHashcat = resolveRecoveryEngine({
    preference: "auto",
    localAvailable: false,
    remoteConnected: true,
    remoteHashcatAvailable: false,
    remoteGpuAvailable: false,
    deviceMode: "gpu",
    hash: exportable,
  });
  assert.equal(missingHashcat.kind, "browser");
  assert.match(missingHashcat.fallbackReason ?? "", /Hashcat/);

  const cpuOnlyRemoteGpuMode = resolveRecoveryEngine({
    preference: "auto",
    localAvailable: true,
    localGpuAvailable: true,
    remoteConnected: true,
    remoteHashcatAvailable: true,
    remoteGpuAvailable: false,
    deviceMode: "gpu",
    hash: exportable,
  });
  assert.equal(cpuOnlyRemoteGpuMode.kind, "tauri-hashcat");
  assert.match(cpuOnlyRemoteGpuMode.fallbackReason ?? "", /GPU/);

  const cpuOnlyRemoteAutoMode = resolveRecoveryEngine({
    preference: "auto",
    localAvailable: false,
    remoteConnected: true,
    remoteHashcatAvailable: true,
    remoteGpuAvailable: false,
    deviceMode: "auto",
    hash: exportable,
  });
  assert.equal(cpuOnlyRemoteAutoMode.kind, "remote-hashcat");
});

test("TauriHashcatEngine sends compensating cancel if cancelled before start_hashcat_job resolves and serializes pause/resume", async () => {
  const calls: string[] = [];
  let releaseStart: (() => void) | null = null;
  const invokeFn = async (cmd: string) => {
    calls.push(cmd);
    if (cmd === "start_hashcat_job") {
      await new Promise<void>((resolve) => { releaseStart = resolve; });
    }
    return undefined;
  };
  const listenFn = async () => () => undefined;
  const engine = new TauriHashcatEngine(asTauriOptions(invokeFn, listenFn));
  const completions: CrackResult[] = [];
  engine.start(startOptions((r) => completions.push(r)));
  await sleep(5);
  engine.cancel();
  releaseStart?.();
  await sleep(10);
  assert.equal(completions[0]?.status, "cancelled");
  assert.equal(calls.filter((c) => c === "cancel_hashcat_job").length >= 2, true);

  // Verify FIFO serialization of rapid pause -> resume
  const order: string[] = [];
  let releasePause: (() => void) | null = null;
  const orderedInvoke = async (cmd: string) => {
    if (cmd === "pause_hashcat_job") {
      order.push("pause:start");
      await new Promise<void>((resolve) => { releasePause = resolve; });
      order.push("pause:end");
    } else if (cmd === "resume_hashcat_job") {
      order.push("resume:start");
      order.push("resume:end");
    }
    return undefined;
  };
  const engine2 = new TauriHashcatEngine(asTauriOptions(orderedInvoke, listenFn));
  engine2.start(startOptions(() => undefined));
  await sleep(5);
  engine2.pause();
  engine2.resume();
  await sleep(5);
  assert.deepEqual(order, ["pause:start"]);
  releasePause?.();
  await sleep(10);
  assert.deepEqual(order, ["pause:start", "pause:end", "resume:start", "resume:end"]);
  engine2.dispose();
});
