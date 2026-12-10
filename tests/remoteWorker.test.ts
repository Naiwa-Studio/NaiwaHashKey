import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  fetchRemoteVitals,
  normalizeRemoteEndpoint,
  probeRemoteWorker,
  RemoteHashcatEngine,
} from "../src/core/crack/remoteEngine.ts";
import {
  buildBruteMask,
  buildRemoteHashcatArgs,
  createRemoteWorkerServer,
  hashcatRuleLines,
  parseHashcatDevices,
  verifyBearerToken,
} from "../src/remote/worker.ts";
import type { CrackProgress, CrackResult, ZipCrackTarget } from "../src/core/types.ts";

function makeTarget(): ZipCrackTarget {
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

function createMockHashcatBin(dir: string): string {
  const scriptPath = path.join(dir, "mock-hashcat.mjs");
  const script = `#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
if (args.includes("--version")) {
  console.log("v6.2.6");
  process.exit(0);
}
if (args.includes("-I")) {
  console.log(\`CUDA Info:
==========

Backend Device ID #1
  Name...........: NVIDIA GeForce RTX 4090
  Processor(s)...: 128
\`);
  process.exit(0);
}

const outIdx = args.indexOf("--outfile");
const outFile = outIdx !== -1 ? args[outIdx + 1] : null;
const isSlow = args.includes("--slow-test") || (outFile && readFileSync(args[args.length - 2], "utf8").includes("SLOW_JOB"));
const shouldFind = args.some((a) => a.includes("candidates.txt"))
  ? readFileSync(args[args.length - 1], "utf8").includes("open-sesame")
  : readFileSync(args[args.length - 2], "utf8").includes("FIND_ME");

const emitProgress = (tried, total) => {
  console.log(JSON.stringify({
    progress: [tried, total],
    devices: [{ device_id: 1, device_name: "NVIDIA GeForce RTX 4090", speed: 1250000, temp: 64, util: 98 }]
  }));
};

if (isSlow) {
  let paused = false;
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    if (chunk.includes("p")) paused = true;
    if (chunk.includes("r")) paused = false;
  });
  let step = 0;
  const timer = setInterval(() => {
    if (paused) return;
    step += 10;
    emitProgress(step, 100);
    if (step >= 100) {
      clearInterval(timer);
      process.exit(1);
    }
  }, 40);
} else {
  emitProgress(5, 10);
  setTimeout(() => {
    emitProgress(10, 10);
    if (shouldFind && outFile) {
      writeFileSync(outFile, "open-sesame\\n", "utf8");
      process.exit(0);
    }
    process.exit(1);
  }, 25);
}
`;
  writeFileSync(scriptPath, script, "utf8");
  chmodSync(scriptPath, 0o755);
  return scriptPath;
}

test("parseHashcatDevices parses CUDA, OpenCL GPU, and CPU device blocks", () => {
  const output = `
CUDA Info:
==========

Backend Device ID #1
  Name...........: NVIDIA GeForce RTX 4090
  Processor(s)...: 128

OpenCL Info:
============

OpenCL Platform ID #1
  Backend Device ID #2
    Type...........: GPU
    Name...........: AMD Radeon RX 7900 XTX
  Backend Device ID #3
    Type...........: CPU
    Name...........: Intel(R) Xeon(R) CPU E5-2680
`;
  const devices = parseHashcatDevices(output);
  assert.equal(devices.length, 3);
  assert.deepEqual(devices[0], { id: 1, name: "NVIDIA GeForce RTX 4090", type: "gpu" });
  assert.deepEqual(devices[1], { id: 2, name: "AMD Radeon RX 7900 XTX", type: "gpu" });
  assert.deepEqual(devices[2], { id: 3, name: "Intel(R) Xeon(R) CPU E5-2680", type: "cpu" });
});

test("parseHashcatDevices ignores OpenCL platform Name headers and deduplicates CUDA/OpenCL aliases", () => {
  const output = `
hashcat (v6.2.6) starting in backend information mode

CUDA Info:
==========

CUDA.Version.: 13.0

Backend Device ID #1 (Alias: #2)
  Name...........: Tesla T4
  Processor(s)...: 40
  Memory.Total...: 14912 MB

OpenCL Info:
============

OpenCL Platform ID #1
  Vendor..: NVIDIA Corporation
  Name....: NVIDIA CUDA
  Version.: OpenCL 3.0 CUDA 13.0.84

  Backend Device ID #2 (Alias: #1)
    Type...........: GPU
    Vendor.........: NVIDIA Corporation
    Name...........: Tesla T4

OpenCL Platform ID #2
  Vendor..: The pocl project
  Name....: Portable Computing Language

  Backend Device ID #3
    Type...........: CPU
    Name...........: cpu-skylake-avx512-Intel(R) Xeon(R) CPU @ 2.00GHz
`;
  const devices = parseHashcatDevices(output);
  assert.deepEqual(devices, [
    { id: 1, name: "Tesla T4", type: "gpu" },
    { id: 3, name: "cpu-skylake-avx512-Intel(R) Xeon(R) CPU @ 2.00GHz", type: "cpu" },
  ]);
});

test("buildRemoteHashcatArgs enforces default GPU mode and escapes ? in brute custom charset", () => {
  const gpuArgs = buildRemoteHashcatArgs({
    hashFile: "/tmp/t.hash",
    outFile: "/tmp/out.txt",
    wordlistFile: "/tmp/w.txt",
    hashcatMode: 13600,
    attack: { mode: "dictionary", candidates: ["a"] },
    deviceMode: "gpu",
    workloadProfile: 3,
    gpuAvailable: true,
  });
  assert.equal(gpuArgs.includes("-D"), true);
  assert.equal(gpuArgs[gpuArgs.indexOf("-D") + 1], "2");
  assert.equal(gpuArgs[gpuArgs.indexOf("-w") + 1], "3");

  assert.throws(
    () =>
      buildRemoteHashcatArgs({
        hashFile: "/tmp/t.hash",
        outFile: "/tmp/out.txt",
        wordlistFile: "/tmp/w.txt",
        hashcatMode: 13600,
        attack: { mode: "dictionary", candidates: ["a"] },
        deviceMode: "gpu",
        workloadProfile: 3,
        gpuAvailable: false,
      }),
    /未检测到可用 GPU/,
  );

  const autoCpuArgs = buildRemoteHashcatArgs({
    hashFile: "/tmp/t.hash",
    outFile: "/tmp/out.txt",
    wordlistFile: "/tmp/w.txt",
    hashcatMode: 13600,
    attack: { mode: "dictionary", candidates: ["a"] },
    deviceMode: "auto",
    workloadProfile: 2,
    gpuAvailable: false,
  });
  assert.equal(autoCpuArgs.includes("-D"), false);
  assert.equal(autoCpuArgs[autoCpuArgs.indexOf("-w") + 1], "2");

  const { customCharset, mask } = buildBruteMask({
    digits: true,
    lower: false,
    upper: false,
    symbols: false,
    customChars: "x?y",
    minLength: 1,
    maxLength: 3,
  });
  assert.equal(customCharset, "0123456789x??y");
  assert.equal(mask, "?1?1?1");

  const rules = hashcatRuleLines({ enabledRules: ["capitalize", "leet"], includeOriginal: true });
  assert.deepEqual(rules, [":", "c", "sa4 sA4 se3 sE3 si1 sI1 so0 sO0 ss5 sS5"]);
});

test("normalizeRemoteEndpoint accepts loopback HTTP and remote HTTPS while rejecting cleartext non-loopback HTTP and unsafe inputs", () => {
  assert.deepEqual(normalizeRemoteEndpoint("8787"), { ok: true, url: "http://127.0.0.1:8787" });
  assert.deepEqual(normalizeRemoteEndpoint("127.0.0.1:8787/"), { ok: true, url: "http://127.0.0.1:8787" });
  assert.deepEqual(normalizeRemoteEndpoint("localhost:8787"), { ok: true, url: "http://localhost:8787" });
  assert.deepEqual(normalizeRemoteEndpoint("https://gpu.example.com:8443/api/"), {
    ok: true,
    url: "https://gpu.example.com:8443/api",
  });
  // Cleartext HTTP to non-loopback hosts must be rejected
  const remoteHttp = normalizeRemoteEndpoint("http://192.168.1.50:8787");
  assert.equal(remoteHttp.ok, false);
  if (!remoteHttp.ok) assert.match(remoteHttp.error, /https:\/\//);
  assert.equal(normalizeRemoteEndpoint("gpu.example.com:8787").ok, false);

  assert.equal(normalizeRemoteEndpoint("").ok, false);
  assert.equal(normalizeRemoteEndpoint("ftp://127.0.0.1:8787").ok, false);
  assert.equal(normalizeRemoteEndpoint("http://user:pass@127.0.0.1:8787").ok, false);
  assert.equal(normalizeRemoteEndpoint("http://127.0.0.1:8787?token=leak").ok, false);
  assert.equal(normalizeRemoteEndpoint("99999").ok, false);
});

test("probeRemoteWorker strictly rejects malformed health payloads", async () => {
  const baseValid = {
    ok: true,
    version: "0.3.0",
    engine: "remote-hashcat",
    hashcatAvailable: true,
    hashcatVersion: "v6.2.6",
    gpuAvailable: true,
    defaultDeviceMode: "gpu",
    defaultWorkloadProfile: 3,
    devices: [{ id: 1, name: "RTX 4090", type: "gpu" }],
    activeJobId: null,
  };
  for (const malformed of [
    { ...baseValid, defaultDeviceMode: 123 },
    { ...baseValid, defaultWorkloadProfile: 9 },
    { ...baseValid, devices: [{ id: "bad", name: "GPU", type: "gpu" }] },
    { ...baseValid, devices: [null] },
    { ...baseValid, devices: [{ id: 1, name: "", type: "gpu" }] },
  ]) {
    const res = await probeRemoteWorker({
      endpoint: "127.0.0.1:8787",
      token: "nwk_test",
      fetchFn: async () =>
        new Response(JSON.stringify(malformed), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    });
    assert.equal(res.ok, false);
  }
});

test("fetchRemoteVitals strictly rejects malformed vitals payloads and accepts a valid one", async () => {
  const baseValid = {
    memory: { usedBytes: 1024, totalBytes: 2048, usedPercent: 50 },
    gpu: [{ id: 0, name: "RTX 4090", tempC: 62, utilPercent: 80 }],
    source: "job",
    sampledAt: 1700000000000,
  };
  for (const malformed of [
    { ...baseValid, memory: { ...baseValid.memory, usedPercent: "50" } },
    { ...baseValid, gpu: [{ id: "bad", name: "GPU", tempC: 1, utilPercent: 1 }] },
    { ...baseValid, gpu: [{ id: 0, name: "", tempC: 1, utilPercent: 1 }] },
    { ...baseValid, gpu: [null] },
    { ...baseValid, source: "idle" },
    { ...baseValid, sampledAt: "now" },
  ]) {
    const res = await fetchRemoteVitals({
      endpoint: "127.0.0.1:8787",
      token: "nwk_test",
      fetchFn: async () =>
        new Response(JSON.stringify(malformed), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    });
    assert.equal(res.ok, false);
  }

  const valid = await fetchRemoteVitals({
    endpoint: "127.0.0.1:8787",
    token: "nwk_test",
    fetchFn: async () =>
      new Response(JSON.stringify(baseValid), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  });
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.ok ? valid.vitals : null, baseValid);
});

test("RemoteHashcatEngine sends compensating cancel if cancelled/disposed while POST /api/jobs is in flight", async () => {
  const calls: string[] = [];
  let releasePost: (() => void) | null = null;
  const fetchFn: typeof fetch = async (input) => {
    const u = String(input);
    calls.push(u);
    if (u.endsWith("/api/jobs")) {
      return await new Promise<Response>((resolve) => {
        releasePost = () =>
          resolve(
            new Response(JSON.stringify({ jobId: "j", status: "running" }), {
              status: 201,
              headers: { "content-type": "application/json" },
            }),
          );
      });
    }
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  const engine = new RemoteHashcatEngine({ fetchFn });
  const completions: CrackResult[] = [];
  engine.start({
    target: makeTarget(),
    hashString: "$zip2$x$",
    hashcatMode: 13600,
    attack: { mode: "dictionary", candidates: ["x"] },
    remoteEndpoint: "127.0.0.1:8787",
    remoteToken: "nwk_test",
    onProgress: () => undefined,
    onComplete: (r) => completions.push(r),
  });
  await new Promise((r) => setTimeout(r, 5));
  engine.cancel();
  releasePost?.();
  await new Promise((r) => setTimeout(r, 15));

  assert.equal(completions.length, 1);
  assert.equal(completions[0].status, "cancelled");
  assert.equal(calls.some((u) => u.endsWith("/cancel")), true, `expected compensating cancel in ${JSON.stringify(calls)}`);
});

test("RemoteHashcatEngine serializes rapid pause and resume commands strictly in FIFO order", async () => {
  const timeline: string[] = [];
  let releasePause: (() => void) | null = null;
  const fetchFn: typeof fetch = async (input) => {
    const u = String(input);
    if (u.endsWith("/api/jobs")) {
      return new Response(JSON.stringify({ jobId: "j", status: "running" }), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    }
    if (u.endsWith("/events")) {
      return new Response(new ReadableStream({ start() {} }), {
        status: 200,
        headers: { "content-type": "text/event-stream" },
      });
    }
    if (u.endsWith("/pause")) {
      timeline.push("pause:start");
      await new Promise<void>((resolve) => { releasePause = resolve; });
      timeline.push("pause:end");
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }
    if (u.endsWith("/resume")) {
      timeline.push("resume:start");
      timeline.push("resume:end");
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };

  const engine = new RemoteHashcatEngine({ fetchFn });
  engine.start({
    target: makeTarget(),
    hashString: "$zip2$x$",
    hashcatMode: 13600,
    attack: { mode: "dictionary", candidates: ["x"] },
    remoteEndpoint: "127.0.0.1:8787",
    remoteToken: "nwk_test",
    onProgress: () => undefined,
    onComplete: () => undefined,
  });
  await new Promise((r) => setTimeout(r, 10));
  engine.pause();
  engine.resume();
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(timeline, ["pause:start"]);
  releasePause?.();
  await new Promise((r) => setTimeout(r, 15));
  assert.deepEqual(timeline, ["pause:start", "pause:end", "resume:start", "resume:end"]);
  engine.dispose();
});

test("remote-worker/start.sh passes token via NAIWAHASHKEY_TOKEN env var instead of CLI argv", () => {
  const script = readFileSync(path.resolve("remote-worker/start.sh"), "utf8");
  assert.equal(script.includes('export NAIWAHASHKEY_TOKEN="$TOKEN"'), true);
  assert.equal(script.includes('--token "$TOKEN"'), false);
});

test("verifyBearerToken enforces exact constant-time Bearer token match", () => {
  assert.equal(verifyBearerToken("Bearer nwk_secret_123", "nwk_secret_123"), true);
  assert.equal(verifyBearerToken("bearer   nwk_secret_123  ", "nwk_secret_123"), true);
  assert.equal(verifyBearerToken("Bearer\tnwk_secret_123", "nwk_secret_123"), true);
  assert.equal(verifyBearerToken("Bearer nwk_wrong", "nwk_secret_123"), false);
  assert.equal(verifyBearerToken("Bearernwk_secret_123", "nwk_secret_123"), false);
  assert.equal(verifyBearerToken("Bearer   ", "nwk_secret_123"), false);
  assert.equal(verifyBearerToken("Bearer nwk_secret_123\n", "nwk_secret_123"), false);
  assert.equal(verifyBearerToken(`Bearer ${" ".repeat(50_000)}\n`, "nwk_secret_123"), false);
  assert.equal(verifyBearerToken("Basic abc", "nwk_secret_123"), false);
  assert.equal(verifyBearerToken(undefined, "nwk_secret_123"), false);
});

test("remote worker HTTP/SSE server + RemoteHashcatEngine full lifecycle (auth, health, found, exhausted, cancel)", async () => {
  const tempBinDir = mkdtempSync(path.join(os.tmpdir(), "naiwahashkey-mock-hc-"));
  const mockBin = createMockHashcatBin(tempBinDir);
  const handle = await createRemoteWorkerServer({
    host: "127.0.0.1",
    port: 0,
    token: "nwk_test_token_abcdef",
    hashcatBin: mockBin,
    defaultDeviceMode: "gpu",
    defaultWorkloadProfile: 3,
  });

  try {
    const { url } = handle.getAddress();

    // 1. CORS preflight allows loopback/Tauri origins and does NOT reflect arbitrary origins
    const localPreflight = await fetch(`${url}/api/health`, {
      method: "OPTIONS",
      headers: { Origin: "http://localhost:1420" },
    });
    assert.equal(localPreflight.status, 204);
    assert.equal(localPreflight.headers.get("access-control-allow-origin"), "http://localhost:1420");
    const evilPreflight = await fetch(`${url}/api/health`, {
      method: "OPTIONS",
      headers: { Origin: "https://evil.example" },
    });
    assert.equal(evilPreflight.status, 204);
    assert.equal(evilPreflight.headers.get("access-control-allow-origin"), null);

    // 2. Unauthorized rejected with 401
    const unauth = await fetch(`${url}/api/health`);
    assert.equal(unauth.status, 401);

    // 3. probeRemoteWorker rejects wrong token and succeeds with valid token
    const badProbe = await probeRemoteWorker({ endpoint: url, token: "wrong-token" });
    assert.equal(badProbe.ok, false);
    assert.match(badProbe.error, /无效/);

    const goodProbe = await probeRemoteWorker({ endpoint: `${handle.port}`, token: handle.token });
    assert.equal(goodProbe.ok, true);
    assert.equal(goodProbe.health.gpuAvailable, true);
    assert.equal(goodProbe.health.defaultDeviceMode, "gpu");
    assert.equal(goodProbe.health.defaultWorkloadProfile, 3);
    assert.equal(goodProbe.health.devices[0]?.name, "NVIDIA GeForce RTX 4090");

    // 4. RemoteHashcatEngine dictionary hit + SSE progress with deviceSummary + no token in URL
    const observedUrls: string[] = [];
    const spyingFetch: typeof fetch = (input, init) => {
      observedUrls.push(String(input));
      return fetch(input, init);
    };
    const engine = new RemoteHashcatEngine({ fetchFn: spyingFetch });
    const progressEvents: CrackProgress[] = [];

    const foundResult = await new Promise<CrackResult>((resolve) => {
      engine.start({
        target: makeTarget(),
        hashString: "$zip2$test$/zip2$",
        hashcatMode: 13600,
        attack: { mode: "dictionary", candidates: ["wrong", "open-sesame"] },
        deviceMode: "gpu",
        workloadProfile: 3,
        remoteEndpoint: url,
        remoteToken: handle.token,
        onProgress: (p) => progressEvents.push(p),
        onComplete: resolve,
      });
    });

    assert.equal(foundResult.status, "found");
    assert.equal(foundResult.password, "open-sesame");
    assert.equal(progressEvents.length >= 1, true);
    assert.match(progressEvents[0].deviceSummary ?? "", /RTX 4090/);
    assert.equal(
      observedUrls.every((u) => !u.includes(handle.token)),
      true,
      "Auth token must never appear in request URLs",
    );

    // 5. Exhausted run
    const exhaustedResult = await new Promise<CrackResult>((resolve) => {
      engine.start({
        target: makeTarget(),
        hashString: "$zip2$test$/zip2$",
        hashcatMode: 13600,
        attack: { mode: "dictionary", candidates: ["nope1", "nope2"] },
        deviceMode: "gpu",
        workloadProfile: 3,
        remoteEndpoint: url,
        remoteToken: handle.token,
        onProgress: () => undefined,
        onComplete: resolve,
      });
    });
    assert.equal(exhaustedResult.status, "exhausted");

    // 6. Slow run: wait for first live progress, then pause -> resume -> cancel
    let controlsTriggered = false;
    const cancelResult = await new Promise<CrackResult>((resolve) => {
      engine.start({
        target: makeTarget(),
        hashString: "$zip2$SLOW_JOB$/zip2$",
        hashcatMode: 13600,
        attack: { mode: "dictionary", candidates: ["a", "b"] },
        deviceMode: "gpu",
        workloadProfile: 3,
        remoteEndpoint: url,
        remoteToken: handle.token,
        onProgress: () => {
          if (controlsTriggered) return;
          controlsTriggered = true;
          engine.pause();
          setTimeout(() => engine.resume(), 40);
          setTimeout(() => engine.cancel(), 80);
        },
        onComplete: resolve,
      });
    });
    assert.equal(cancelResult.status, "cancelled");
    assert.equal(controlsTriggered, true);

    engine.dispose();
  } finally {
    await handle.close();
    rmSync(tempBinDir, { recursive: true, force: true });
  }
  const leftoverDirs = readdirSync(os.tmpdir()).filter((name) => name.startsWith(`naiwahashkey-remote-${process.pid}-`));
  assert.deepEqual(leftoverDirs, []);
});

test("GET /api/vitals requires auth and reports an idle-probe GPU reading with system memory when no job is running", async () => {
  const handle = await createRemoteWorkerServer({
    host: "127.0.0.1",
    port: 0,
    token: "nwk_vitals_token_idle",
    probeGpuFn: async () => [{ id: 0, name: "Mock Idle GPU", tempC: 55, utilPercent: 12 }],
  });
  try {
    const { url } = handle.getAddress();
    const unauthorized = await fetch(`${url}/api/vitals`);
    assert.equal(unauthorized.status, 401);

    let vitals: Record<string, unknown> = {};
    for (let i = 0; i < 100; i += 1) {
      const res = await fetch(`${url}/api/vitals`, { headers: { Authorization: `Bearer ${handle.token}` } });
      vitals = await res.json();
      if (vitals.source === "idle-probe") break;
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    assert.equal(vitals.source, "idle-probe");
    assert.deepEqual(vitals.gpu, [{ id: 0, name: "Mock Idle GPU", tempC: 55, utilPercent: 12 }]);
    const memory = vitals.memory as { usedBytes: number; totalBytes: number; usedPercent: number };
    assert.equal(memory.totalBytes > 0, true);
    assert.equal(memory.usedBytes >= 0, true);
    assert.equal(memory.usedPercent >= 0 && memory.usedPercent <= 100, true);
    assert.equal(typeof vitals.sampledAt, "number");

    const wrapped = await fetchRemoteVitals({ endpoint: url, token: handle.token });
    assert.equal(wrapped.ok, true);
    assert.equal(wrapped.ok ? wrapped.vitals.source : null, "idle-probe");
  } finally {
    await handle.close();
  }
});

test("GET /api/vitals never fabricates GPU data: reports source unavailable when the idle probe fails", async () => {
  const handle = await createRemoteWorkerServer({
    host: "127.0.0.1",
    port: 0,
    token: "nwk_vitals_token_fail",
    probeGpuFn: async () => {
      throw new Error("nvidia-smi: command not found");
    },
  });
  try {
    const { url } = handle.getAddress();
    await new Promise((resolve) => setTimeout(resolve, 20));
    const res = await fetch(`${url}/api/vitals`, { headers: { Authorization: `Bearer ${handle.token}` } });
    const vitals = await res.json();
    assert.equal(vitals.source, "unavailable");
    assert.deepEqual(vitals.gpu, []);
  } finally {
    await handle.close();
  }
});

test("GET /api/vitals reports live job GPU telemetry instead of the idle probe while a crack job is running", async () => {
  const tempBinDir = mkdtempSync(path.join(os.tmpdir(), "naiwahashkey-vitals-hc-"));
  const mockBin = createMockHashcatBin(tempBinDir);
  const handle = await createRemoteWorkerServer({
    host: "127.0.0.1",
    port: 0,
    token: "nwk_vitals_token_job",
    hashcatBin: mockBin,
    probeGpuFn: async () => [{ id: 9, name: "Idle Probe GPU", tempC: 30, utilPercent: 1 }],
  });
  try {
    const { url } = handle.getAddress();
    const authHeaders = { Authorization: `Bearer ${handle.token}`, "Content-Type": "application/json" };
    const started = await fetch(`${url}/api/jobs`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        hashString: "$zip2$SLOW_JOB$/zip2$",
        hashcatMode: 13600,
        attack: { mode: "dictionary", candidates: ["a", "b"] },
        deviceMode: "gpu",
        workloadProfile: 3,
      }),
    });
    assert.equal(started.status, 201);
    const { jobId } = (await started.json()) as { jobId: string };

    let vitals: Record<string, unknown> = {};
    for (let i = 0; i < 200; i += 1) {
      const res = await fetch(`${url}/api/vitals`, { headers: authHeaders });
      vitals = await res.json();
      if (vitals.source === "job") break;
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    assert.equal(vitals.source, "job");
    const gpu = vitals.gpu as Array<{ id: number; name: string; tempC: number | null; utilPercent: number | null }>;
    assert.equal(gpu[0]?.name, "NVIDIA GeForce RTX 4090");
    assert.equal(gpu[0]?.tempC, 64);
    assert.equal(gpu[0]?.utilPercent, 98);

    await fetch(`${url}/api/jobs/${jobId}/cancel`, { method: "POST", headers: authHeaders });
  } finally {
    await handle.close();
    rmSync(tempBinDir, { recursive: true, force: true });
  }
});
