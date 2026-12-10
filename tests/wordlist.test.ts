import assert from "node:assert/strict";
import test from "node:test";
import {
  addUserWordlist,
  BUILTIN_WORDLISTS,
  CLUE_HARD_CAP,
  clearUserWordlists,
  dedupeCandidates,
  deleteUserWordlist,
  estimateClues,
  generateClueCandidates,
  loadUserWordlists,
  parseWordlistFile,
  parseWordlistText,
  parseWordlistTextDetailed,
  dedupeCandidatesDetailed,
  normalizeClues,
  truncatePasteInput,
  COMBINED_CANDIDATE_HARD_CAP,
  WORDLIST_MAX_FILE_BYTES,
  WORDLIST_MAX_LINES,
} from "../src/core/wordlist.ts";
import { installThrowingStorage } from "./helpers/mockStorage.ts";

test("built-in wordlists are read-only, realistic, include Top 100 and expanded public MIT libraries", () => {
  assert.equal(BUILTIN_WORDLISTS.length >= 9, true);
  const allUnique = new Set<string>();
  for (const list of BUILTIN_WORDLISTS) {
    assert.equal(list.readonly, true);
    assert.equal(list.count, list.entries.length);
    assert.equal(new Set(list.entries).size, list.entries.length);
    for (const entry of list.entries) allUnique.add(entry);
  }
  assert.equal(allUnique.size >= 90_000, true, `expected >= 90k unique built-in passwords, got ${allUnique.size}`);
  const top100 = BUILTIN_WORDLISTS.find((list) => list.id === "builtin-top100");
  assert.equal(top100?.entries.length, 100);
  assert.equal(top100?.entries.includes("123456"), true);
  assert.equal(top100?.entries.includes("password"), true);

  const cn50k = BUILTIN_WORDLISTS.find((list) => list.id === "builtin-chinese-top50k");
  assert.equal(cn50k?.entries.length, 50_000);
  assert.equal(cn50k?.entries.includes("5201314"), true);

  const ncsc50k = BUILTIN_WORDLISTS.find((list) => list.id === "builtin-ncsc-top50k");
  assert.equal(ncsc50k?.entries.length, 50_000);
});

test("parseWordlistText strips BOM, handles CRLF, removes empty lines, preserves password characters", () => {
  assert.deepEqual(parseWordlistText("\ufeffabc\r\n\r\n a b \n\t\nxyz\n"), ["abc", " a b ", "xyz"]);
  assert.deepEqual(parseWordlistText(""), []);
});

test("clue case variants include original, lower, Title, UPPER, and alternating forms", () => {
  const candidates = generateClueCandidates(["naiwa"], {
    caseVariants: true,
    numberSuffixes: false,
    leetSpeak: false,
    combineClues: false,
  });
  for (const expected of ["naiwa", "Naiwa", "NAIWA", "nAiwa"]) {
    assert.equal(candidates.includes(expected), true, expected);
  }
});

test("clue suffixes and leet substitutions are generated with bounded output", () => {
  const candidates = generateClueCandidates(["naiwa"], {
    caseVariants: false,
    numberSuffixes: true,
    leetSpeak: true,
    combineClues: false,
  });
  for (const expected of ["naiwa123", "naiwa2024", "naiwa!", "n4iwa", "na1wa"]) {
    assert.equal(candidates.includes(expected), true, expected);
  }
  assert.equal(candidates.length <= 32 * 19, true);
});

test("multi-clue combinations include both orders and common separators", () => {
  const candidates = generateClueCandidates(["alice", "1990"], {
    caseVariants: false,
    numberSuffixes: false,
    leetSpeak: false,
    combineClues: true,
  });
  for (const expected of ["alice1990", "alice_1990", "alice-1990", "alice.1990", "alice@1990", "1990alice"]) {
    assert.equal(candidates.includes(expected), true, expected);
  }
});

test("clue estimation is exact below the cap and preview is limited to twelve", () => {
  const rules = {
    caseVariants: true,
    numberSuffixes: true,
    leetSpeak: true,
    combineClues: true,
  };
  const estimate = estimateClues(["naiwa", "1998"], rules);
  const generated = generateClueCandidates(["naiwa", "1998"], rules);
  assert.equal(estimate.estimatedCount, generated.length);
  assert.equal(estimate.preview.length <= 12, true);
  assert.deepEqual(estimate.preview, generated.slice(0, estimate.preview.length));
  assert.equal(estimate.exceedsCap, false);
});

test("clue generator enforces warning metadata and hard safety cap", () => {
  const clues = ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel", "india", "juliet"];
  const rules = {
    caseVariants: true,
    numberSuffixes: true,
    leetSpeak: true,
    combineClues: true,
  };
  const estimate = estimateClues(clues, rules);
  assert.equal(estimate.exceedsWarning, true);
  assert.equal(estimate.exceedsCap, true);
  assert.equal(estimate.capLimit, CLUE_HARD_CAP);
  const generated = generateClueCandidates(clues, rules);
  assert.equal(generated.length <= CLUE_HARD_CAP, true);
  assert.equal(new Set(generated).size, generated.length);
});

test("dedupeCandidates merges sources preserving first occurrence order", () => {
  assert.deepEqual(dedupeCandidates(["a", "b"], ["b", "c"], undefined, ["a", "d"]), ["a", "b", "c", "d"]);
});

test("user wordlists persist, reload, dedupe identical content, and delete cleanly", () => {
  clearUserWordlists();
  const first = addUserWordlist({
    name: "测试词表",
    source: "paste",
    entries: ["one", "two", "one"],
    dedupeByContent: true,
  });
  assert.ok(first);
  assert.equal(first.record.count, 2);
  assert.equal(first.reusedExisting, false);

  const duplicate = addUserWordlist({
    name: "另一个名字",
    source: "paste",
    entries: ["one", "two"],
    dedupeByContent: true,
  });
  assert.ok(duplicate);
  assert.equal(duplicate.reusedExisting, true);
  assert.equal(duplicate.record.id, first.record.id);
  assert.equal(loadUserWordlists().length, 1);

  const loaded = loadUserWordlists();
  assert.deepEqual(loaded[0].entries, ["one", "two"]);
  const remaining = deleteUserWordlist(first.record.id);
  assert.equal(remaining.storageOk, true);
  assert.equal(remaining.lists.length, 0);
  assert.equal(loadUserWordlists().length, 0);
});

test("bounded parser reports line truncation metadata without materializing omitted lines", () => {
  const text = Array.from({ length: WORDLIST_MAX_LINES + 25 }, (_, index) => `pw${index}`).join("\n");
  const parsed = parseWordlistTextDetailed(text);
  assert.equal(parsed.rejected, false);
  assert.equal(parsed.truncated, true);
  assert.equal(parsed.lineTruncated, true);
  assert.equal(parsed.entries.length, WORDLIST_MAX_LINES);
  assert.equal(parsed.acceptedLines, WORDLIST_MAX_LINES);
  assert.equal(parsed.totalCandidateLines, WORDLIST_MAX_LINES + 25);
  assert.equal(parsed.omittedLines, 25);
});

test("bounded parser respects byte limit at UTF-8 code point boundaries", () => {
  const parsed = parseWordlistTextDetailed("ab\n🙂cd\nef", { maxBytes: 5, maxLines: 100 });
  assert.equal(parsed.byteTruncated, true);
  // The emoji is four bytes and is never sliced in half; the partial final line is excluded by the byte cap.
  assert.deepEqual(parsed.entries, ["ab"]);
  assert.equal(parsed.inputBytes > parsed.processedBytes, true);
});

test("wordlist files over 5 MiB are rejected before full decode", async () => {
  const oversized = new Blob([new Uint8Array(WORDLIST_MAX_FILE_BYTES + 1)]);
  const parsed = await parseWordlistFile(oversized);
  assert.equal(parsed.rejected, true);
  assert.equal(parsed.rejectionReason, "file-too-large");
  assert.equal(parsed.entries.length, 0);
  assert.equal(parsed.inputBytes, WORDLIST_MAX_FILE_BYTES + 1);
});

test("truncatePasteInput enforces the 5 MiB bound before state storage without splitting Unicode", () => {
  const oversizedAscii = "a".repeat(WORDLIST_MAX_FILE_BYTES + 100);
  const truncated = truncatePasteInput(oversizedAscii);
  assert.equal(truncated.truncated, true);
  assert.equal(truncated.processedBytes, WORDLIST_MAX_FILE_BYTES);
  assert.equal(truncated.text.length, WORDLIST_MAX_FILE_BYTES);

  const unicode = truncatePasteInput("aaaa🙂b", 5);
  assert.equal(unicode.truncated, true);
  assert.equal(unicode.text, "aaaa");
  assert.equal(unicode.processedBytes, 4);

  const exact = truncatePasteInput("abc🙂", 7);
  assert.equal(exact.truncated, false);
  assert.equal(exact.text, "abc🙂");
  assert.equal(exact.processedBytes, 7);
});

test("normalizeClues stops iterating immediately after 64 unique non-empty clues", () => {
  const expected = Array.from({ length: 64 }, (_, index) => `clue-${index}`);
  const clues = expected.slice();
  Object.defineProperty(clues, "64", {
    configurable: true,
    get() {
      throw new Error("input was scanned beyond the 64-clue hard cap");
    },
  });

  assert.deepEqual(normalizeClues(clues), expected);
  assert.deepEqual(normalizeClues(["  one  ", "", "one", "two", "   "]), ["one", "two"]);
});

test("combined dedupe enforces the 200k browser candidate hard cap", () => {
  const source = Array.from({ length: COMBINED_CANDIDATE_HARD_CAP + 10 }, (_, index) => `candidate-${index}`);
  const result = dedupeCandidatesDetailed(undefined, source);
  assert.equal(result.truncated, true);
  assert.equal(result.capLimit, COMBINED_CANDIDATE_HARD_CAP);
  assert.equal(result.entries.length, COMBINED_CANDIDATE_HARD_CAP);
  assert.equal(new Set(result.entries).size, result.entries.length);
  assert.equal(dedupeCandidates(source).length, COMBINED_CANDIDATE_HARD_CAP);
});

test("addUserWordlist enforces the per-wordlist line cap and reports truncation", () => {
  clearUserWordlists();
  const entries = Array.from({ length: WORDLIST_MAX_LINES + 7 }, (_, index) => `line-${index}`);
  const result = addUserWordlist({ name: "超大词表", source: "import", entries });
  assert.ok(result);
  assert.equal(result.record.count, WORDLIST_MAX_LINES);
  assert.equal(result.inputTruncated, true);
  assert.equal(result.omittedInputEntries, 7);
  assert.equal(result.storageOk, true);
  clearUserWordlists();
});

test("wordlist storage write failures are propagated rather than hidden", () => {
  const restore = installThrowingStorage();
  try {
    const added = addUserWordlist({ name: "失败词表", source: "paste", entries: ["one"] });
    assert.ok(added);
    assert.equal(added.storageOk, false);
    assert.match(added.storageError ?? "", /quota/);
    const deleted = deleteUserWordlist(added.record.id);
    assert.equal(deleted.storageOk, false);
    assert.equal(clearUserWordlists().ok, false);
  } finally {
    restore();
  }
  clearUserWordlists();
});

test("50 clues with every rule enabled estimate and generation remain capped and fast", () => {
  const clues = Array.from({ length: 50 }, (_, index) => `clue${index}x`);
  const rules = {
    caseVariants: true,
    numberSuffixes: true,
    leetSpeak: true,
    combineClues: true,
  };

  const estimateStart = performance.now();
  const estimate = estimateClues(clues, rules);
  const estimateMs = performance.now() - estimateStart;
  assert.equal(estimate.exceedsCap, true);
  assert.equal(estimate.preview.length <= 12, true);
  assert.equal(estimateMs < 150, true, `estimate took ${estimateMs}ms`);

  const generateStart = performance.now();
  const generated = generateClueCandidates(clues, rules);
  const generateMs = performance.now() - generateStart;
  assert.equal(generated.length, CLUE_HARD_CAP);
  assert.equal(new Set(generated).size, generated.length);
  assert.equal(generateMs < 500, true, `generation took ${generateMs}ms`);
});
