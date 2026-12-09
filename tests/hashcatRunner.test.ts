import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { runHashcatJob } from "../src/core/crack/hashcatRunner.ts";
import type { CrackProgress } from "../src/core/types.ts";

function createMockHashcatBin(dir: string): string {
  const scriptPath = path.join(dir, "mock-hashcat.mjs");
  const script = `#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const outIdx = args.indexOf("--outfile");
const outFile = outIdx !== -1 ? args[outIdx + 1] : null;
const hashFileContent = readFileSync(args[args.length - 2], "utf8");
const isSlow = hashFileContent.includes("SLOW_JOB");
const shouldFind = readFileSync(args[args.length - 1], "utf8").includes("open-sesame");

const emitProgress = (tried, total) => {
  console.log(JSON.stringify({
    progress: [tried, total],
    devices: [{ device_id: 1, device_name: "NVIDIA GeForce RTX 4090", speed: 1250000, temp: 64, util: 98 }]
  }));
};

if (isSlow) {
  let step = 0;
  const timer = setInterval(() => {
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
  }, 20);
}
`;
  writeFileSync(scriptPath, script, "utf8");
  chmodSync(scriptPath, 0o755);
  return scriptPath;
}

function leftoverTempDirs(): string[] {
  return readdirSync(os.tmpdir()).filter((name) => name.startsWith(`naiwahashkey-remote-${process.pid}-`));
}

test("runHashcatJob resolves 'found' for a matching dictionary candidate and cleans up its temp dir", async () => {
  const tempBinDir = mkdtempSync(path.join(os.tmpdir(), "naiwahashkey-mock-hc-"));
  try {
    const mockBin = createMockHashcatBin(tempBinDir);
    const progressEvents: CrackProgress[] = [];
    const handle = runHashcatJob({
      hashcatBin: mockBin,
      hashString: "$zip2$test$/zip2$",
      hashcatMode: 13600,
      attack: { mode: "dictionary", candidates: ["wrong", "open-sesame"] },
      deviceMode: "gpu",
      workloadProfile: 3,
      gpuAvailable: true,
      detectedDevices: [{ id: 1, name: "NVIDIA GeForce RTX 4090", type: "gpu" }],
      onProgress: (p) => progressEvents.push(p),
    });
    const result = await handle.result;
    assert.equal(result.status, "found");
    assert.equal(result.password, "open-sesame");
    assert.equal(progressEvents.length >= 1, true);
    assert.match(progressEvents[0].deviceSummary ?? "", /RTX 4090/);
    assert.deepEqual(leftoverTempDirs(), []);
  } finally {
    rmSync(tempBinDir, { recursive: true, force: true });
  }
});

test("runHashcatJob resolves 'exhausted' when no candidate matches", async () => {
  const tempBinDir = mkdtempSync(path.join(os.tmpdir(), "naiwahashkey-mock-hc-"));
  try {
    const mockBin = createMockHashcatBin(tempBinDir);
    const handle = runHashcatJob({
      hashcatBin: mockBin,
      hashString: "$zip2$test$/zip2$",
      hashcatMode: 13600,
      attack: { mode: "dictionary", candidates: ["nope1", "nope2"] },
      deviceMode: "gpu",
      workloadProfile: 3,
      gpuAvailable: true,
      detectedDevices: [],
    });
    const result = await handle.result;
    assert.equal(result.status, "exhausted");
    assert.deepEqual(leftoverTempDirs(), []);
  } finally {
    rmSync(tempBinDir, { recursive: true, force: true });
  }
});

test("runHashcatJob cancel() settles 'cancelled' promptly and still cleans up the temp dir", async () => {
  const tempBinDir = mkdtempSync(path.join(os.tmpdir(), "naiwahashkey-mock-hc-"));
  try {
    const mockBin = createMockHashcatBin(tempBinDir);
    let firstProgress = false;
    const handle = runHashcatJob({
      hashcatBin: mockBin,
      hashString: "$zip2$SLOW_JOB$/zip2$",
      hashcatMode: 13600,
      attack: { mode: "dictionary", candidates: ["a", "b"] },
      deviceMode: "gpu",
      workloadProfile: 3,
      gpuAvailable: true,
      detectedDevices: [],
      onProgress: () => {
        if (firstProgress) return;
        firstProgress = true;
        handle.cancel();
      },
    });
    const result = await handle.result;
    assert.equal(result.status, "cancelled");
    assert.equal(firstProgress, true);
    assert.deepEqual(leftoverTempDirs(), []);
  } finally {
    rmSync(tempBinDir, { recursive: true, force: true });
  }
});

test("runHashcatJob pause()/resume() return false once the job has already settled", async () => {
  const tempBinDir = mkdtempSync(path.join(os.tmpdir(), "naiwahashkey-mock-hc-"));
  try {
    const mockBin = createMockHashcatBin(tempBinDir);
    const handle = runHashcatJob({
      hashcatBin: mockBin,
      hashString: "$zip2$test$/zip2$",
      hashcatMode: 13600,
      attack: { mode: "dictionary", candidates: ["nope"] },
      deviceMode: "gpu",
      workloadProfile: 3,
      gpuAvailable: true,
      detectedDevices: [],
    });
    assert.equal(handle.pause(), true);
    assert.equal(handle.resume(), true);
    await handle.result;
    assert.equal(handle.pause(), false);
    assert.equal(handle.resume(), false);
    assert.equal(handle.cancel(), undefined);
  } finally {
    rmSync(tempBinDir, { recursive: true, force: true });
  }
});

test("runHashcatJob throws synchronously for an invalid hashString instead of spawning hashcat", () => {
  assert.throws(() => {
    runHashcatJob({
      hashcatBin: "hashcat",
      hashString: "",
      hashcatMode: 13600,
      attack: { mode: "dictionary", candidates: ["a"] },
      deviceMode: "cpu",
      workloadProfile: 3,
      gpuAvailable: false,
      detectedDevices: [],
    });
  }, /hashString/);
});

test("runHashcatJob throws synchronously when the attack config is invalid (no process spawned, no temp dir leaked)", () => {
  assert.throws(() => {
    runHashcatJob({
      hashcatBin: "hashcat",
      hashString: "$zip2$test$/zip2$",
      hashcatMode: 13600,
      attack: { mode: "mask", config: { mask: "", custom1: "", custom2: "", custom3: "", custom4: "" } },
      deviceMode: "cpu",
      workloadProfile: 3,
      gpuAvailable: false,
      detectedDevices: [],
    });
  }, /掩码/);
  assert.deepEqual(leftoverTempDirs(), []);
});
