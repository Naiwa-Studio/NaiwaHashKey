import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  estimateBruteForce,
  iterateAttackCandidates,
  iterateBruteForce,
  iterateMask,
  MAX_BRUTE_LENGTH,
} from "../src/core/crack/generators.ts";
import { buildBruteMask, buildRemoteHashcatArgs } from "../src/core/crack/hashcatRunner.ts";
import { estimatePatternKeyspace, iteratePatternCandidates } from "../src/core/crack/pattern.ts";
import { parseSshQuickInput } from "../src/core/crack/sshClient.ts";
import {
  buildCheckpointKey,
  buildHashKey,
  computeUntestedBruteMinLength,
} from "../src/core/checkpoint.ts";
import {
  DEFAULT_SMART_CLUES_CONFIG,
  expandDateTokens,
  expandNumberTokens,
  generateSmartClues,
} from "../src/core/smartClues.ts";
import {
  buildAutoPipelineStages,
  buildInstantProbeCandidates,
  compileVisualBlocks,
  formatHumanSpeed,
  isExcessiveEta,
  THIRTY_DAYS_SECONDS,
} from "../src/core/crack/autoPipeline.ts";
import { createMcpServer } from "../src/mcp/server.ts";
import type { ArchiveInspection, HashTestedRecord } from "../src/core/types.ts";

test("bruteforce supports up to 16 characters and O(1) skip resumes at exact offset", () => {
  assert.equal(MAX_BRUTE_LENGTH, 16);
  const est = estimateBruteForce({
    digits: true,
    lower: false,
    upper: false,
    symbols: false,
    customChars: "",
    minLength: 1,
    maxLength: 16,
  });
  assert.equal(est.error, null);
  assert.equal(est.charsetSize, 10);

  const built = buildBruteMask({
    digits: true,
    lower: false,
    upper: false,
    symbols: false,
    customChars: "",
    minLength: 8,
    maxLength: 12,
  });
  assert.equal(built.mask, "?d".repeat(12));

  // Verify O(1) skip on 1..3 digits matches exact tail slice
  const full = [...iterateBruteForce({
    digits: true,
    lower: false,
    upper: false,
    symbols: false,
    customChars: "",
    minLength: 1,
    maxLength: 3,
  })];
  const resumed = [...iterateBruteForce({
    digits: true,
    lower: false,
    upper: false,
    symbols: false,
    customChars: "",
    minLength: 1,
    maxLength: 3,
  }, 125n)];
  assert.deepEqual(resumed, full.slice(125));

  // Verify O(1) skip on mask matches exact tail slice
  const fullMask = [...iterateMask({ mask: "ab?d?d", custom1: "", custom2: "", custom3: "", custom4: "" })];
  const resumedMask = [...iterateMask({ mask: "ab?d?d", custom1: "", custom2: "", custom3: "", custom4: "" }, 47n)];
  assert.deepEqual(resumedMask, fullMask.slice(47));

  // Verify skip on dictionary attack
  const dictResumed = [...iterateAttackCandidates({ mode: "dictionary", candidates: ["a", "b", "c", "d"] }, 2n)];
  assert.deepEqual(dictResumed, ["c", "d"]);
});

test("smart clues expands birthdays, phone tails, combinations, and optional unknown trailing digits", () => {
  const dates = expandDateTokens(["1998-05-20"]);
  for (const expected of ["19980520", "980520", "0520", "520", "1998", "98"]) {
    assert.equal(dates.includes(expected), true, expected);
  }
  const nums = expandNumberTokens(["13800138999"]);
  assert.equal(nums.includes("8999"), true);
  assert.equal(nums.includes("138999"), true);

  const res = generateSmartClues({
    ...DEFAULT_SMART_CLUES_CONFIG,
    words: ["abc", "zs"],
    dates: ["19980520"],
    numbers: ["888"],
    trailingDigitsMax: 2,
  });
  for (const expected of ["abc", "Abc", "abc19980520", "abc0520", "Abc@0520", "zs888", "abc123", "abc09"]) {
    assert.equal(res.candidates.includes(expected), true, expected);
  }
});

test("arbitrary pattern generator handles brace choices, optional slots, ranges, and skip", () => {
  // User's exact example: "abd12" or without "12" it's "@" (plus optional trailing digit)
  const expr = "{abd,Abd}{12,@,}";
  const total = estimatePatternKeyspace({ patterns: [expr] });
  assert.equal(total, 6n);
  const all = [...iteratePatternCandidates({ patterns: [expr] })];
  assert.deepEqual(all, ["abd12", "abd@", "abd", "Abd12", "Abd@", "Abd"]);

  const skipped = [...iteratePatternCandidates({ patterns: [expr] }, 3n)];
  assert.deepEqual(skipped, ["Abd12", "Abd@", "Abd"]);

  // Structured segments with range and optional mask
  const segList = [...iteratePatternCandidates({
    segments: [["abd", "Abd"], ["12", "@"], { range: [2024, 2025], optional: true }],
  })];
  assert.equal(segList.includes("abd12"), true);
  assert.equal(segList.includes("abd@"), true);
  assert.equal(segList.includes("Abd@2025"), true);
});

test("same-hash memory auto-skips previously exhausted brute-force lengths", () => {
  const hk = buildHashKey("$zip2$*0*3*0*deadbeef*$/zip2$");
  assert.equal(hk.startsWith("hk_"), true);
  const ck = buildCheckpointKey({ hashKey: hk, attackMode: "bruteforce", uiTab: "bruteforce", configSummary: "0123456789|1-8" });
  assert.equal(ck.startsWith("cp_"), true);

  const tested: HashTestedRecord[] = [
    {
      id: "r1",
      hashKey: hk,
      archiveName: "a.zip",
      attackMode: "bruteforce",
      uiTab: "bruteforce",
      summary: "暴力 1–6位 数字",
      bruteCharset: "0123456789",
      bruteMinLength: 1,
      bruteMaxLength: 6,
      status: "exhausted",
      tried: 1111110,
      updatedAt: Date.now(),
    },
  ];
  const res = computeUntestedBruteMinLength(tested, "0123456789", 1, 8);
  assert.equal(res.effectiveMin, 7);
  assert.equal(res.allCovered, false);
  assert.equal(res.skippedCount, 1_111_110n);

  const fullyCovered = computeUntestedBruteMinLength(tested, "0123456789", 1, 6);
  assert.equal(fullyCovered.allCovered, true);
});

test("buildRemoteHashcatArgs supports hwmonTempAbort and --hwmon-disable and --skip", () => {
  const argsTemp = buildRemoteHashcatArgs({
    hashFile: "/tmp/a.hash",
    outFile: "/tmp/out.txt",
    wordlistFile: "/tmp/w.txt",
    hashcatMode: 13600,
    attack: { mode: "dictionary", candidates: ["a"] },
    deviceMode: "cpu",
    workloadProfile: 2,
    gpuAvailable: false,
    skip: 500,
    hwmonTempAbort: 95,
  });
  assert.equal(argsTemp.includes("--hwmon-temp-abort=95"), true);
  assert.equal(argsTemp.includes("--skip"), true);

  const argsDisabled = buildRemoteHashcatArgs({
    hashFile: "/tmp/a.hash",
    outFile: "/tmp/out.txt",
    wordlistFile: "/tmp/w.txt",
    hashcatMode: 13600,
    attack: { mode: "dictionary", candidates: ["a"] },
    deviceMode: "cpu",
    workloadProfile: 2,
    gpuAvailable: false,
    hwmonTempAbort: 0,
  });
  assert.equal(argsDisabled.includes("--hwmon-disable"), true);
});

test("parseSshQuickInput extracts host, port, and username from pasted ssh commands", () => {
  assert.deepEqual(
    parseSshQuickInput("ssh -p 34567 root@connect.bjb1.seetacloud.com"),
    { host: "connect.bjb1.seetacloud.com", port: 34567, username: "root" },
  );
  assert.deepEqual(
    parseSshQuickInput("ubuntu@10.0.0.5:2222"),
    { host: "10.0.0.5", port: 2222, username: "ubuntu" },
  );
  assert.equal(parseSshQuickInput("1.2.3.4"), null);
});

test("MCP crack tool runs flexible pattern mode ({abd,Abd}{12,@,}) and supports skip resume", async () => {
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), "nwk-mcp-pattern-"));
  const archivePath = path.join(tmpDir, "demo.zip");
  writeFileSync(archivePath, "dummy");

  const fakeInspection: ArchiveInspection = {
    archiveFormat: "zip",
    entries: 1,
    directories: 0,
    encryptedEntries: 1,
    encryption: ["ZipCrypto"],
    primaryEncryption: "zipCrypto",
    primaryEncryptionLabel: "ZipCrypto",
    crackable: true,
    hash: {
      format: "pkzip2",
      hashcatMode: 17200,
      hashString: "$pkzip2$mock$/pkzip2$",
      hashcatExportable: true,
      targetEntryName: "a.txt",
      targetEntrySize: 10,
      target: {
        kind: "zipCrypto",
        entryName: "a.txt",
        compressionMethod: 0,
        compressedSize: 10,
        uncompressedSize: 10,
        crc32: 0,
        checkByte: 0,
        usesModTimeCheck: false,
        dosModTime: 0,
        encryptedData: new Uint8Array(12),
      },
    },
  };

  try {
    const server = createMcpServer({
      allowedRoot: tmpDir,
      inspectArchive: async () => fakeInspection,
      verifyCandidate: async (_target, pwd) => pwd === "Abd@",
    });

    const startRes = await server.handle({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "crack",
        arguments: {
          file_path: "demo.zip",
          attack_mode: "pattern",
          patterns: ["{abd,Abd}{12,@,}"],
          skip: 2,
        },
      },
    });
    const started = JSON.parse((startRes?.result as { content: Array<{ text: string }> }).content[0].text);
    assert.equal(started.skip, 2);

    // Wait briefly for CPU async loop to finish
    let job: Record<string, unknown> = {};
    for (let i = 0; i < 30; i += 1) {
      await new Promise((r) => setTimeout(r, 15));
      const pollRes = await server.handle({
        jsonrpc: "2.0",
        id: 2 + i,
        method: "tools/call",
        params: { name: "get_job", arguments: { job_id: started.job_id } },
      });
      job = JSON.parse((pollRes?.result as { content: Array<{ text: string }> }).content[0].text);
      if (job.status !== "running") break;
    }
    assert.equal(job.status, "found");
    assert.equal(job.password, "Abd@");
    assert.equal(job.skip, 2);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("auto pipeline, 3-second instant probe, visual block builder, and 30-day ETA dissuasion", () => {
  const probe = buildInstantProbeCandidates("学习资料_20250520.zip");
  assert.equal(probe.includes("学习资料_20250520"), true);
  assert.equal(probe.includes("20250520"), true);
  assert.equal(probe.includes("123456"), true);
  assert.equal(probe.includes("0000"), true);

  const stages = buildAutoPipelineStages("demo.zip");
  assert.equal(stages.length, 4);
  assert.equal(stages[0].stageNumber, 1);
  assert.equal(stages[1].attack.mode, "bruteforce");

  // Mask-compatible visual blocks compile directly to a native Hashcat mask
  const maskCompiled = compileVisualBlocks([
    { id: "1", kind: "literal", value: "abc" },
    { id: "2", kind: "digits", count: 4 },
  ]);
  assert.equal(maskCompiled.error, null);
  assert.equal(maskCompiled.maskConfig?.mask, "abc?d?d?d?d");
  assert.equal(maskCompiled.keyspace, 10_000n);

  // Choice blocks (like abd12 or abd@ or abd) compile to flexible pattern
  const choiceCompiled = compileVisualBlocks([
    { id: "1", kind: "literal", value: "abd" },
    { id: "2", kind: "choices", choices: ["12", "@"], optional: true },
  ]);
  assert.equal(choiceCompiled.error, null);
  assert.equal(choiceCompiled.maskConfig, null);
  assert.equal(choiceCompiled.keyspace, 3n);
  assert.equal(choiceCompiled.preview.includes("abd12"), true);
  assert.equal(choiceCompiled.preview.includes("abd@"), true);
  assert.equal(choiceCompiled.preview.includes("abd"), true);

  assert.equal(formatHumanSpeed(128_000), "每秒尝试 12.8 万次");
  assert.equal(isExcessiveEta(THIRTY_DAYS_SECONDS + 1), true);
  assert.equal(isExcessiveEta(3600), false);
});
