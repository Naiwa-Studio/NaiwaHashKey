import assert from "node:assert/strict";
import test from "node:test";
import type { CrackResult } from "../src/core/types.ts";
import { inspectZip } from "../src/core/zip.ts";
import { asBlob, createZipJsAesFixture } from "./helpers/zipFixtures.ts";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface HarnessMessage {
  type: string;
  progress?: { tried: number; total: number; speed: number };
  result?: CrackResult;
}

async function createWorkerHarness(label: string): Promise<{
  outbound: HarnessMessage[];
  send: (message: unknown) => void;
  waitForComplete: () => Promise<CrackResult>;
}> {
  const outbound: HarnessMessage[] = [];
  const scope = {
    onmessage: null as null | ((event: { data: unknown }) => void),
    postMessage(message: HarnessMessage) {
      outbound.push(message);
    },
  };
  Object.defineProperty(globalThis, "self", {
    value: scope,
    configurable: true,
    writable: true,
  });
  await import(`../src/core/crack/worker.ts?test=${label}`);
  assert.equal(typeof scope.onmessage, "function");

  return {
    outbound,
    send: (message) => scope.onmessage!({ data: message }),
    waitForComplete: async () => {
      const deadline = Date.now() + 5000;
      while (Date.now() < deadline) {
        const done = outbound.find((message) => message.type === "complete")?.result;
        if (done) return done;
        await sleep(5);
      }
      throw new Error("worker completion timed out");
    },
  };
}

async function aesTarget(password: string) {
  const zip = await createZipJsAesFixture({ password, strength: 1 });
  const inspection = await inspectZip(asBlob(zip));
  assert.ok(inspection.hash);
  return inspection.hash.target;
}

test("recovery worker starts, pauses, resumes, reports progress, and finds the password", async () => {
  const harness = await createWorkerHarness("basic");
  const password = "worker-correct-password";
  const target = await aesTarget(password);
  const candidates = Array.from({ length: 40 }, (_, index) => `wrong-${index}`);
  candidates.push(password);

  harness.send({ type: "start", target, candidates });
  harness.send({ type: "pause" });
  await sleep(80);
  assert.equal(harness.outbound.some((message) => message.type === "complete"), false);
  harness.send({ type: "resume" });

  const result = await harness.waitForComplete();
  assert.equal(result.status, "found");
  assert.equal(result.password, password);
  assert.equal(result.tried, candidates.length);
  assert.equal(result.total, candidates.length);
  assert.equal(harness.outbound.some((message) => message.type === "progress"), true);
});

test("cancel delivered while async verifyCandidate is in flight resolves as cancelled, never found", async () => {
  const harness = await createWorkerHarness("cancel-race");
  const password = "first-candidate-is-correct";
  const target = await aesTarget(password);

  harness.send({ type: "start", target, candidates: [password, "later"] });
  harness.send({ type: "cancel" });
  const result = await harness.waitForComplete();
  assert.equal(result.status, "cancelled");
  assert.equal(result.password, undefined);
  assert.notEqual(result.status, "found");
});

test("worker emits an explicit paused progress message whose speed is exactly zero", async () => {
  const harness = await createWorkerHarness("paused-speed");
  const target = await aesTarget("not-in-list");
  const candidates = Array.from({ length: 20 }, (_, index) => `wrong-${index}`);

  harness.send({ type: "start", target, candidates });
  harness.send({ type: "pause" });
  await sleep(20);
  assert.equal(harness.outbound.length >= 2, true);
  assert.equal(harness.outbound[0].type, "progress");
  assert.equal(harness.outbound[1].type, "progress");
  assert.equal(harness.outbound[1].progress?.speed, 0);

  harness.send({ type: "cancel" });
  const result = await harness.waitForComplete();
  assert.equal(result.status, "cancelled");
});

test("worker verification exceptions are reported as error completions", async () => {
  const harness = await createWorkerHarness("error");
  harness.send({
    type: "start",
    target: { kind: "not-a-real-target" },
    candidates: ["candidate"],
  });
  const result = await harness.waitForComplete();
  assert.equal(result.status, "error");
  assert.match(result.errorMessage ?? "", /目标类型|不受支持/);
  assert.equal(result.tried, 0);
});

test("worker resolves a corrupted unknown attack mode as terminal error with finite totals", async () => {
  const harness = await createWorkerHarness("unknown-attack-mode");
  harness.send({
    type: "start",
    target: { kind: "not-a-real-target" },
    attack: { mode: "corrupted", candidates: ["x"] },
  });
  const result = await harness.waitForComplete();
  assert.equal(result.status, "error");
  assert.match(result.errorMessage ?? "", /不支持的攻击模式/);
  assert.equal(Number.isFinite(result.total), true);
  assert.notEqual(result.status, "exhausted");
});
