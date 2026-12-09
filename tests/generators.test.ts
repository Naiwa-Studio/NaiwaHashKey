import assert from "node:assert/strict";
import test from "node:test";
import { estimateAttackKeyspace, estimateBruteForce, estimateRules, hashcatRuleLines, iterateAttackCandidates, iterateBruteForce, iterateMask, iterateRules, parseMask } from "../src/core/crack/generators.ts";

const empty = { custom1: "", custom2: "", custom3: "", custom4: "" };

test("mask placeholders, escaping, custom charsets, exact keyspace and streaming order", () => {
  const parsed = parseMask({ mask: "a?d??x?1", custom1: "Z", custom2: "", custom3: "", custom4: "" });
  assert.equal(parsed.error, null);
  assert.equal(parsed.keyspace, 10n);
  assert.deepEqual(parsed.preview.slice(0, 4), ["a0?xZ","a1?xZ","a2?xZ","a3?xZ"]);
  assert.deepEqual([...iterateMask({ mask: "?d?d", ...empty })].slice(0, 12), ["00","01","02","03","04","05","06","07","08","09","10","11"]);
  assert.equal(parseMask({ mask: "?1", custom1: "", custom2: "x", custom3: "", custom4: "" }).error?.includes("?1"), true);
  assert.equal(parseMask({ mask: "?q", ...empty }).error?.includes("?q"), true);
  assert.equal(parseMask({ mask: "?3?4", custom1: "", custom2: "", custom3: "AB", custom4: "cd" }).keyspace, 4n);
});

test("bruteforce dedupes charset, validates lengths, estimates exact sum and streams O(1)", () => {
  const estimate = estimateBruteForce({ digits: true, lower: false, upper: false, symbols: false, customChars: "012", minLength: 1, maxLength: 2 });
  assert.equal(estimate.charset, "0123456789");
  assert.equal(estimate.keyspace, 110n);
  assert.deepEqual(estimate.preview.slice(0, 3), ["0","1","2"]);
  assert.deepEqual([...iterateBruteForce({ digits: false, lower: false, upper: false, symbols: false, customChars: "ab", minLength: 2, maxLength: 2 })], ["aa","ab","ba","bb"]);
  assert.match(estimateBruteForce({ digits: true, lower: false, upper: false, symbols: false, customChars: "", minLength: 0, maxLength: 1 }).error ?? "", /1 ≤/);
});

test("unicode emoji brute-force keyspace exactly matches generated candidates", () => {
  const config = { digits: false, lower: false, upper: false, symbols: false, customChars: "😀🚀", minLength: 2, maxLength: 2 };
  const estimate = estimateBruteForce(config);
  assert.equal(estimate.charsetSize, 2);
  assert.equal(estimate.keyspace, 4n);
  assert.deepEqual([...iterateBruteForce(config)], ["😀😀", "😀🚀", "🚀😀", "🚀🚀"]);
});

test("rules presets deduplicate per base word, preview, and stream lazily", () => {
  const config = { enabledRules: ["upper", "appendDigits", "leet"] as never, includeOriginal: true };
  const estimate = estimateRules(["pass", "pass"], config);
  assert.equal(estimate.estimatedTotal > 0n, true);
  assert.equal(estimate.previewRows.length, 1);
  assert.equal(estimate.previewRows[0].samples.length <= 6, true);
  const values = [...iterateRules(["pass"], config)];
  assert.equal(values[0], "pass");
  assert.equal(values.includes("PASS"), true);
  assert.equal(values.includes("pass123"), true);
  assert.equal(values.includes("p455"), true);
  assert.equal(new Set(values).size, values.length);
  const attack = { mode: "rules" as const, baseWords: ["ab"], config: { enabledRules: ["upper"] as never, includeOriginal: true } };
  assert.deepEqual([...iterateAttackCandidates(attack)], ["ab", "AB"]);
  assert.equal(estimateAttackKeyspace(attack), 2n);
});

test("unknown attack modes throw explicit terminal errors instead of producing NaN or silence", () => {
  const corrupt = { mode: "corrupted", candidates: ["x"] } as never;
  assert.throws(() => estimateAttackKeyspace(corrupt), /不支持的攻击模式/);
  assert.throws(() => [...iterateAttackCandidates(corrupt)], /不支持的攻击模式/);
});

test("hashcat rule lines mirror every browser rule preset without expansion or truncation", () => {
  const lines = hashcatRuleLines({
    enabledRules: ["capitalize", "upper", "lower", "reverse", "duplicate", "appendDigits", "appendYears", "appendSymbols", "leet"],
    includeOriginal: true,
  });
  assert.equal(lines[0], ":");
  assert.deepEqual(lines.slice(1, 6), ["c", "u", "l", "r", "d"]);
  for (const expected of ["$1", "$1 $2 $3", "$1 $2 $3 $4", "$6 $6 $6", "$8 $8 $8", "$2 $0 $2 $6", "$9 $9", "$0 $0", "$!", "$@", "$#", "$?", "$1 $2 $3 $!", "sa4 sA4 se3 sE3 si1 sI1 so0 sO0 ss5 sS5"]) {
    assert.equal(lines.includes(expected), true, expected);
  }
  assert.throws(() => hashcatRuleLines({ enabledRules: ["bogus"] as never, includeOriginal: false }), /不支持的规则预设/);
});
