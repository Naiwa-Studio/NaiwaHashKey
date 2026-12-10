import type { ClueEstimate, ClueRuleOptions, WordlistRecord, WordlistSourceType } from "./types.ts";
import { readStorageJson, removeStorageValueResult, writeStorageJsonResult } from "./storage.ts";
import type { StorageOperationResult } from "./storage.ts";
import { RECENT_NETDISK_ENTRIES } from "./wordlists/recentNetdisk.ts";
import { CHINESE_TOP_10K_ENTRIES, CHINESE_TOP_50K_ENTRIES } from "./wordlists/chinesePublic.ts";
import {
  GLOBAL_TOP_10K_ENTRIES,
  NCSC_TOP_50K_ENTRIES,
  PROBABLE_TOP_12K_ENTRIES,
} from "./wordlists/globalPublic.ts";

export const CLUE_WARNING_THRESHOLD = 20_000;
export const CLUE_HARD_CAP = 100_000;
export const CLUE_PREVIEW_COUNT = 12;
export const WORDLIST_MAX_FILE_BYTES = 5 * 1024 * 1024;
export const WORDLIST_MAX_LINES = 100_000;
export const COMBINED_CANDIDATE_HARD_CAP = 200_000;
export const CLUE_INPUT_HARD_CAP = 64;

const WORDLISTS_STORAGE_KEY = "naiwahashkey.wordlists.v1";
const MAX_LEET_VARIANTS_PER_SEED = 32;

export type UserWordlistSource = Exclude<WordlistSourceType, "builtin">;

export interface StoredWordlist extends WordlistRecord {
  entries: string[];
  fingerprint: string;
}

export interface AddWordlistResult {
  record: StoredWordlist;
  lists: StoredWordlist[];
  reusedExisting: boolean;
  storageOk: boolean;
  storageError?: string;
  inputTruncated: boolean;
  omittedInputEntries: number;
}

export interface WordlistMutationResult {
  lists: StoredWordlist[];
  storageOk: boolean;
  storageError?: string;
}

export interface WordlistParseResult {
  entries: string[];
  truncated: boolean;
  rejected: boolean;
  rejectionReason?: "file-too-large" | "read-failed";
  inputBytes: number;
  processedBytes: number;
  totalCandidateLines: number;
  acceptedLines: number;
  omittedLines: number;
  byteTruncated: boolean;
  lineTruncated: boolean;
}

export interface DedupeCandidatesResult {
  entries: string[];
  truncated: boolean;
  capLimit: number;
}

export interface PasteInputTruncationResult {
  text: string;
  truncated: boolean;
  processedBytes: number;
}

function unique(values: Iterable<string>): string[] {
  const seen = new Set<string>();
  const output: string[] = [];
  for (const value of values) {
    if (!seen.has(value)) {
      seen.add(value);
      output.push(value);
    }
  }
  return output;
}

function generatedNumericBirthdayEntries(): string[] {
  const entries: string[] = [
    "123456",
    "123456789",
    "12345678",
    "111111",
    "000000",
    "112233",
    "121212",
    "123123",
    "1314520",
    "5201314",
    "7758521",
    "0101",
    "0202",
    "0303",
    "0404",
    "0505",
    "0606",
    "0707",
    "0808",
    "0909",
    "1010",
    "1111",
    "1212",
    "0520",
    "0715",
    "1001",
    "1024",
    "1224",
    "1225",
  ];
  for (let year = 1950; year <= 2030; year += 1) entries.push(String(year));
  for (const year of ["80", "85", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "00", "01", "02", "03", "04", "05"]) {
    for (const day of ["0101", "0520", "1001", "1212"]) entries.push(`${year}${day}`);
  }
  return unique(entries);
}

function generatedYearWordEntries(): string[] {
  const bases = [
    "password",
    "admin",
    "welcome",
    "hello",
    "login",
    "master",
    "woaini",
    "nihao",
    "zhangsan",
    "lisi",
    "wangwu",
    "xiaoming",
    "xiaohong",
    "baobei",
    "mima",
    "shouji",
    "diannao",
    "pengyou",
    "aiguo",
    "xingfu",
  ];
  const suffixes = ["123", "520", "1314", "2023", "2024", "2025", "2026", "!"];
  return unique(bases.flatMap((base) => [base, ...suffixes.map((suffix) => `${base}${suffix}`)]));
}

export interface BuiltinWordlist extends WordlistRecord {
  readonly entries: readonly string[];
}

export const BUILTIN_WORDLISTS: readonly BuiltinWordlist[] = [
  {
    id: "builtin-top100",
    name: "常见弱口令 Top 100",
    source: "builtin",
    count: 100,
    createdAt: 0,
    readonly: true,
    description: "最常见的 100 个弱口令，适合第一轮快速排查",
    entries: [
      "123456", "123456789", "12345", "qwerty", "password", "12345678", "111111", "123123",
      "1234567890", "1234567", "qwerty123", "000000", "1q2w3e", "aa123456", "abc123", "password1",
      "1234", "qwertyuiop", "123321", "password123", "iloveyou", "654321", "666666", "987654321",
      "123qwe", "qazwsx", "admin", "root", "letmein", "welcome", "dragon", "monkey",
      "football", "sunshine", "master", "shadow", "superman", "batman", "login", "starwars",
      "hello", "freedom", "whatever", "trustno1", "ninja", "chelsea", "liverpool", "soccer",
      "baseball", "basketball", "qaz123", "wsx123", "zxcvbnm", "asdfgh", "asdfghjkl", "passw0rd",
      "p@ssw0rd", "admin123", "root123", "test123", "user123", "demo123", "love123", "a123456",
      "a123456789", "qwerty123456", "123456a", "123456789a", "5201314", "woaini", "woaini520", "woaini1314",
      "zhangsan", "wanglei", "liuyang", "xiaoming", "password2024", "admin2024", "welcome2024", "hello123",
      "abc123456", "a1b2c3", "1qaz2wsx", "qwe123", "qwe123456", "zxc123", "asd123", "asd123456",
      "q1w2e3", "q1w2e3r4", "zaq12wsx", "xsw23edc", "147258369", "12345678910", "112233", "121212",
      "12344321", "1314520", "7758521", "888888",
    ],
  },
  {
    id: "builtin-netdisk-recent",
    name: "2023–2026 热点弱口令 & 网盘解压码",
    source: "builtin",
    count: RECENT_NETDISK_ENTRIES.length,
    createdAt: 0,
    readonly: true,
    description: "近年公开高频弱口令（SecLists 2023–2025）与常见中文网盘解压码、键盘走位",
    entries: RECENT_NETDISK_ENTRIES,
  },
  {
    id: "builtin-chinese-top10k",
    name: "中文高频密码 Top 10,000（公开库）",
    source: "builtin",
    count: CHINESE_TOP_10K_ENTRIES.length,
    createdAt: 0,
    readonly: true,
    description: "SecLists MIT 公开中文高频密码前 1 万条，覆盖拼音、QQ/数字习惯与常见中文密码",
    entries: CHINESE_TOP_10K_ENTRIES,
  },
  {
    id: "builtin-global-top10k",
    name: "全球高频弱口令 Top 10,000（公开库）",
    source: "builtin",
    count: GLOBAL_TOP_10K_ENTRIES.length,
    createdAt: 0,
    readonly: true,
    description: "合并 SecLists MIT Xato 10M 与 10k-most-common 公开库，全球最高频弱口令",
    entries: GLOBAL_TOP_10K_ENTRIES,
  },
  {
    id: "builtin-probable-top12k",
    name: "高概率真实密码 Top 12,000（Probable-v2）",
    source: "builtin",
    count: PROBABLE_TOP_12K_ENTRIES.length,
    createdAt: 0,
    readonly: true,
    description: "SecLists MIT Probable-v2 高概率真实密码分布榜单，适合英文与复合弱口令",
    entries: PROBABLE_TOP_12K_ENTRIES,
  },
  {
    id: "builtin-chinese-top50k",
    name: "中文扩展高频库 Top 50,000（公开库）",
    source: "builtin",
    count: CHINESE_TOP_50K_ENTRIES.length,
    createdAt: 0,
    readonly: true,
    description: "SecLists MIT 公开中文高频密码前 5 万条，适合中度深度字典排查",
    entries: CHINESE_TOP_50K_ENTRIES,
  },
  {
    id: "builtin-ncsc-top50k",
    name: "英国 NCSC 公开弱口令 Top 50,000",
    source: "builtin",
    count: NCSC_TOP_50K_ENTRIES.length,
    createdAt: 0,
    readonly: true,
    description: "英国国家网络安全中心（NCSC）公开 Top 5 万条真实泄露弱口令（SecLists MIT）",
    entries: NCSC_TOP_50K_ENTRIES,
  },
  {
    id: "builtin-numbers-birthdays",
    name: "常见数字与生日组合",
    source: "builtin",
    count: generatedNumericBirthdayEntries().length,
    createdAt: 0,
    readonly: true,
    description: "年份、日期、纪念日与常见数字串组合",
    entries: generatedNumericBirthdayEntries(),
  },
  {
    id: "builtin-years-pinyin-english",
    name: "常见年份与拼音/英文组合",
    source: "builtin",
    count: generatedYearWordEntries().length,
    createdAt: 0,
    readonly: true,
    description: "常见英文词、拼音词与年份/数字后缀组合",
    entries: generatedYearWordEntries(),
  },
];

export function getBuiltinEntries(id: string): readonly string[] {
  return BUILTIN_WORDLISTS.find((list) => list.id === id)?.entries ?? [];
}

function fingerprintEntries(entries: readonly string[]): string {
  let hash = 0x811c9dc5;
  const mix = (value: number) => {
    hash ^= value;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  };
  mix(entries.length);
  for (const entry of entries) {
    mix(entry.length);
    for (let index = 0; index < entry.length; index += 1) mix(entry.charCodeAt(index));
  }
  return hash.toString(16).padStart(8, "0");
}

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `wl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function validateStoredWordlist(value: unknown): StoredWordlist | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<StoredWordlist>;
  if (
    typeof candidate.id !== "string" ||
    typeof candidate.name !== "string" ||
    (candidate.source !== "import" && candidate.source !== "paste" && candidate.source !== "clues") ||
    typeof candidate.createdAt !== "number" ||
    !Array.isArray(candidate.entries) ||
    !candidate.entries.every((entry) => typeof entry === "string")
  ) {
    return null;
  }
  const entries = unique(candidate.entries);
  return {
    id: candidate.id,
    name: candidate.name,
    source: candidate.source,
    count: entries.length,
    createdAt: candidate.createdAt,
    readonly: false,
    description: typeof candidate.description === "string" ? candidate.description : undefined,
    entries,
    fingerprint: typeof candidate.fingerprint === "string" ? candidate.fingerprint : fingerprintEntries(entries),
  };
}

export function loadUserWordlists(): StoredWordlist[] {
  const raw = readStorageJson(WORDLISTS_STORAGE_KEY);
  if (!raw || typeof raw !== "object") return [];
  const lists = (raw as { lists?: unknown }).lists;
  if (!Array.isArray(lists)) return [];
  return lists.map(validateStoredWordlist).filter((list): list is StoredWordlist => list !== null);
}

export function saveUserWordlistsResult(lists: StoredWordlist[]): StorageOperationResult {
  return writeStorageJsonResult(WORDLISTS_STORAGE_KEY, { version: 1, lists });
}

export function saveUserWordlists(lists: StoredWordlist[]): boolean {
  return saveUserWordlistsResult(lists).ok;
}

export function clearUserWordlists(): StorageOperationResult {
  return removeStorageValueResult(WORDLISTS_STORAGE_KEY);
}

export function addUserWordlist(input: {
  name: string;
  source: UserWordlistSource;
  entries: string[];
  description?: string;
  dedupeByContent?: boolean;
}): AddWordlistResult | null {
  const uniqueInput = unique(input.entries.filter((entry) => entry.length > 0));
  const entries = uniqueInput.slice(0, WORDLIST_MAX_LINES);
  if (entries.length === 0) return null;
  const omittedInputEntries = uniqueInput.length - entries.length;
  const inputTruncated = omittedInputEntries > 0;
  const fingerprint = fingerprintEntries(entries);
  const existingLists = loadUserWordlists();

  if (input.dedupeByContent) {
    const existing = existingLists.find(
      (list) => list.source === input.source && list.fingerprint === fingerprint,
    );
    if (existing) {
      return {
        record: existing,
        lists: existingLists,
        reusedExisting: true,
        storageOk: true,
        inputTruncated,
        omittedInputEntries,
      };
    }
  }

  const record: StoredWordlist = {
    id: createId(),
    name: input.name.trim() || "未命名词表",
    source: input.source,
    count: entries.length,
    createdAt: Date.now(),
    readonly: false,
    description: input.description,
    entries,
    fingerprint,
  };
  const lists = [record, ...existingLists];
  const write = saveUserWordlistsResult(lists);
  return {
    record,
    lists,
    reusedExisting: false,
    storageOk: write.ok,
    storageError: write.errorMessage,
    inputTruncated,
    omittedInputEntries,
  };
}

export function deleteUserWordlist(id: string): WordlistMutationResult {
  const lists = loadUserWordlists().filter((list) => list.id !== id);
  const write = saveUserWordlistsResult(lists);
  return {
    lists,
    storageOk: write.ok,
    storageError: write.errorMessage,
  };
}

function utf8ByteLengthAt(text: string, index: number): number {
  const code = text.charCodeAt(index);
  if (code < 0x80) return 1;
  if (code < 0x800) return 2;
  if (code >= 0xd800 && code <= 0xdbff && index + 1 < text.length) {
    const next = text.charCodeAt(index + 1);
    if (next >= 0xdc00 && next <= 0xdfff) return 4;
  }
  return 3;
}

/**
 * Truncates paste input before it enters React state. The scan stops as soon
 * as the byte cap is exceeded, so oversized paste payloads do not trigger a
 * full additional UTF-8 measurement pass merely to discover that they are too
 * large. Truncation never splits a Unicode code point.
 */
export function truncatePasteInput(
  text: string,
  maxBytes = WORDLIST_MAX_FILE_BYTES,
): PasteInputTruncationResult {
  let processedBytes = 0;
  let index = 0;
  while (index < text.length) {
    const width = utf8ByteLengthAt(text, index);
    if (processedBytes + width > maxBytes) {
      return {
        text: text.slice(0, index),
        truncated: true,
        processedBytes,
      };
    }
    processedBytes += width;
    index += width === 4 ? 2 : 1;
  }
  return { text, truncated: false, processedBytes };
}

function byteBoundedText(text: string, maxBytes: number): {
  text: string;
  inputBytes: number;
  processedBytes: number;
  byteTruncated: boolean;
} {
  let inputBytes = 0;
  let processedBytes = 0;
  let cutoff = text.length;
  let byteTruncated = false;

  for (let index = 0; index < text.length; index += 1) {
    const width = utf8ByteLengthAt(text, index);
    if (!byteTruncated && inputBytes + width > maxBytes) {
      byteTruncated = true;
      cutoff = index;
      processedBytes = inputBytes;
    }
    inputBytes += width;
    if (width === 4) index += 1;
  }
  if (!byteTruncated) processedBytes = inputBytes;
  return {
    text: byteTruncated ? text.slice(0, cutoff) : text,
    inputBytes,
    processedBytes,
    byteTruncated,
  };
}

/**
 * Bounded line parser. It scans the input once and never materializes lines
 * beyond WORDLIST_MAX_LINES, while still counting how many non-empty candidate
 * lines were omitted. Lines themselves are not trimmed or otherwise mutated.
 */
export function parseWordlistTextDetailed(
  text: string,
  options: { maxBytes?: number; maxLines?: number } = {},
): WordlistParseResult {
  const maxBytes = options.maxBytes ?? WORDLIST_MAX_FILE_BYTES;
  const maxLines = options.maxLines ?? WORDLIST_MAX_LINES;
  const withoutBom = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const byteWindow = byteBoundedText(withoutBom, maxBytes);
  const source = byteWindow.text;
  const entries: string[] = [];
  let totalCandidateLines = 0;
  let omittedLines = 0;
  let lineStart = 0;

  function commitLine(endExclusive: number): void {
    let lineEnd = endExclusive;
    if (lineEnd > lineStart && source.charCodeAt(lineEnd - 1) === 0x0d) lineEnd -= 1;
    const line = source.slice(lineStart, lineEnd);
    if (line.trim().length === 0) return;
    totalCandidateLines += 1;
    if (entries.length < maxLines) entries.push(line);
    else omittedLines += 1;
  }

  for (let index = 0; index < source.length; index += 1) {
    if (source.charCodeAt(index) === 0x0a) {
      commitLine(index);
      lineStart = index + 1;
    }
  }
  if (lineStart < source.length) commitLine(source.length);

  const lineTruncated = omittedLines > 0;
  return {
    entries,
    truncated: byteWindow.byteTruncated || lineTruncated,
    rejected: false,
    inputBytes: byteWindow.inputBytes,
    processedBytes: byteWindow.processedBytes,
    totalCandidateLines,
    acceptedLines: entries.length,
    omittedLines,
    byteTruncated: byteWindow.byteTruncated,
    lineTruncated,
  };
}

export function parseWordlistText(text: string): string[] {
  return parseWordlistTextDetailed(text).entries;
}

function rejectedWordlistParse(
  reason: "file-too-large" | "read-failed",
  inputBytes: number,
): WordlistParseResult {
  return {
    entries: [],
    truncated: false,
    rejected: true,
    rejectionReason: reason,
    inputBytes,
    processedBytes: 0,
    totalCandidateLines: 0,
    acceptedLines: 0,
    omittedLines: 0,
    byteTruncated: false,
    lineTruncated: false,
  };
}

/**
 * Reads at most the accepted byte window before decoding. Oversized files are
 * rejected outright rather than silently turning a binary truncation point
 * into a plausible-looking final password line.
 */
export async function parseWordlistFile(file: Blob): Promise<WordlistParseResult> {
  if (file.size > WORDLIST_MAX_FILE_BYTES) return rejectedWordlistParse("file-too-large", file.size);
  try {
    const boundedSlice = file.slice(0, WORDLIST_MAX_FILE_BYTES);
    const parsed = parseWordlistTextDetailed(await boundedSlice.text(), {
      maxBytes: WORDLIST_MAX_FILE_BYTES,
      maxLines: WORDLIST_MAX_LINES,
    });
    return { ...parsed, inputBytes: file.size };
  } catch {
    return rejectedWordlistParse("read-failed", file.size);
  }
}

export function dedupeCandidatesDetailed(
  maxCandidates = COMBINED_CANDIDATE_HARD_CAP,
  ...sources: Array<Iterable<string> | null | undefined>
): DedupeCandidatesResult {
  const capLimit = Math.max(0, Math.min(maxCandidates, COMBINED_CANDIDATE_HARD_CAP));
  const seen = new Set<string>();
  const output: string[] = [];
  let truncated = false;

  outer: for (const source of sources) {
    if (!source) continue;
    for (const candidate of source) {
      // Stop before scanning additional source material once the safe pool is
      // full. This is deliberately conservative: extra inputs may be duplicates,
      // but scanning them all would defeat the point of the resource bound.
      if (output.length >= capLimit) {
        truncated = true;
        break outer;
      }
      if (!seen.has(candidate)) {
        seen.add(candidate);
        output.push(candidate);
      }
    }
  }
  return { entries: output, truncated, capLimit };
}

export function dedupeCandidates(...sources: Array<Iterable<string> | null | undefined>): string[] {
  return dedupeCandidatesDetailed(COMBINED_CANDIDATE_HARD_CAP, ...sources).entries;
}

const NUMBER_SUFFIXES = [
  "1",
  "12",
  "123",
  "1234",
  "123456",
  "0",
  "01",
  "666",
  "888",
  "2023",
  "2024",
  "2025",
  "2026",
  "!",
  "@",
  "#",
  "?",
  "123!",
];

const COMBINATION_SEPARATORS = ["", "_", "-", ".", "@"];

const LEET_SUBSTITUTIONS: Record<string, string[]> = {
  a: ["4", "@"],
  e: ["3"],
  i: ["1"],
  o: ["0"],
  s: ["5", "$"],
  t: ["7"],
};

export function normalizeClues(clues: string[]): string[] {
  // A small input cap keeps the pair-seed space itself bounded (64 clues =>
  // at most 20,160 ordered separator pairs). Normalize iteratively and stop at
  // that cap instead of mapping/filtering an unbounded input array first.
  const seen = new Set<string>();
  const output: string[] = [];
  for (const clue of clues) {
    const normalized = clue.trim();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    output.push(normalized);
    if (output.length >= CLUE_INPUT_HARD_CAP) break;
  }
  return output;
}

function titleCase(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function alternatingCase(value: string): string {
  let output = "";
  for (let index = 0; index < value.length; index += 1) {
    output += index % 2 === 0 ? value[index].toLowerCase() : value[index].toUpperCase();
  }
  return output;
}

function firstPairAlternatingCase(value: string): string {
  // UI specification example: naiwa -> nAiwa. Include this conservative
  // first-pair form in addition to the full alternating form (nAiWa).
  const lower = value.toLowerCase();
  for (let index = 1; index < lower.length; index += 1) {
    if (/[a-z]/u.test(lower[index])) {
      return lower.slice(0, index) + lower[index].toUpperCase() + lower.slice(index + 1);
    }
  }
  return lower;
}

function caseForms(seed: string, enabled: boolean): string[] {
  if (!enabled) return [seed];
  return unique([
    seed,
    seed.toLowerCase(),
    titleCase(seed),
    seed.toUpperCase(),
    alternatingCase(seed),
    firstPairAlternatingCase(seed),
  ]);
}

function leetForms(seed: string, budget: number): string[] {
  const positions: string[][] = [];
  for (const char of seed) {
    const substitutions = LEET_SUBSTITUTIONS[char.toLowerCase()];
    positions.push(substitutions ? [char, ...substitutions] : [char]);
  }

  const output: string[] = [];
  const current: string[] = [];
  function visit(position: number): void {
    if (output.length >= budget) return;
    if (position === positions.length) {
      output.push(current.join(""));
      return;
    }
    for (const option of positions[position]) {
      current[position] = option;
      visit(position + 1);
      if (output.length >= budget) return;
    }
  }
  visit(0);
  return output;
}

function preSuffixForms(seed: string, rules: ClueRuleOptions): string[] {
  const bases = caseForms(seed, rules.caseVariants);
  if (!rules.leetSpeak) return bases;
  const output: string[] = [];
  const seen = new Set<string>();
  for (const base of bases) {
    for (const variant of leetForms(base, MAX_LEET_VARIANTS_PER_SEED)) {
      if (!seen.has(variant)) {
        seen.add(variant);
        output.push(variant);
        if (output.length >= MAX_LEET_VARIANTS_PER_SEED) return output;
      }
    }
  }
  return output;
}

/** Lazily yields per-seed variants in the same order as the original UI spec. */
function* variantsForSeed(seed: string, rules: ClueRuleOptions): Generator<string, void, undefined> {
  const seen = new Set<string>();
  for (const variant of preSuffixForms(seed, rules)) {
    if (!seen.has(variant)) {
      seen.add(variant);
      yield variant;
    }
    if (!rules.numberSuffixes) continue;
    for (const suffix of NUMBER_SUFFIXES) {
      const candidate = `${variant}${suffix}`;
      if (!seen.has(candidate)) {
        seen.add(candidate);
        yield candidate;
      }
    }
  }
}

/**
 * Lazily yields unique pair/triple combination seeds. No quadratic or cubic
 * backing array is ever created; consumers can stop the iteration as soon as
 * their candidate budget is exhausted.
 */
function* combinationSeeds(clues: string[]): Generator<string, void, undefined> {
  const seen = new Set<string>();
  function* emit(seed: string): Generator<string, void, undefined> {
    if (!seen.has(seed)) {
      seen.add(seed);
      yield seed;
    }
  }

  if (clues.length >= 2) {
    for (const first of clues) {
      for (const second of clues) {
        if (first === second) continue;
        for (const separator of COMBINATION_SEPARATORS) {
          yield* emit(`${first}${separator}${second}`);
        }
      }
    }
  }
  // 三元拼接仅在线索很少时启用，避免排列数随线索数快速爆炸。
  if (clues.length > 1 && clues.length <= 3) {
    for (const first of clues) {
      for (const second of clues) {
        if (second === first) continue;
        for (const third of clues) {
          if (third === first || third === second) continue;
          yield* emit(`${first}${second}${third}`);
        }
      }
    }
  }
}

function* clueSeeds(clues: string[], rules: ClueRuleOptions): Generator<string, void, undefined> {
  const normalized = normalizeClues(clues);
  yield* normalized;
  if (rules.combineClues) yield* combinationSeeds(normalized);
}

function estimatedVariantsForSeed(seed: string, rules: ClueRuleOptions): number {
  const presuffixCount = preSuffixForms(seed, rules).length;
  return rules.numberSuffixes ? presuffixCount * (NUMBER_SUFFIXES.length + 1) : presuffixCount;
}

/**
 * Conservative arithmetic upper bound used only to decide whether exact
 * counting is affordable. It scans lazily and stops as soon as the hard cap is
 * crossed, so 50+ clues with every rule enabled do not enumerate millions of
 * combinations merely to render an estimate.
 */
function theoreticalVariantUpperBound(clues: string[], rules: ClueRuleOptions): number {
  let total = 0;
  for (const seed of clueSeeds(clues, rules)) {
    total += estimatedVariantsForSeed(seed, rules);
    if (total > CLUE_HARD_CAP) break;
  }
  return total;
}

function scanCandidates(
  clues: string[],
  rules: ClueRuleOptions,
  limit: number,
): { count: number; preview: string[]; hitLimit: boolean } {
  const seen = new Set<string>();
  const preview: string[] = [];
  let count = 0;

  outer: for (const seed of clueSeeds(clues, rules)) {
    for (const candidate of variantsForSeed(seed, rules)) {
      if (seen.has(candidate)) continue;
      seen.add(candidate);
      count += 1;
      if (preview.length < CLUE_PREVIEW_COUNT) preview.push(candidate);
      if (count >= limit) return { count, preview, hitLimit: true };
    }
  }
  return { count, preview, hitLimit: false };
}

export function generateClueCandidates(
  clues: string[],
  rules: ClueRuleOptions,
  cap = CLUE_HARD_CAP,
): string[] {
  const limit = Math.max(0, Math.min(cap, CLUE_HARD_CAP));
  const seen = new Set<string>();
  const output: string[] = [];

  outer: for (const seed of clueSeeds(clues, rules)) {
    for (const candidate of variantsForSeed(seed, rules)) {
      if (output.length >= limit) break outer;
      if (!seen.has(candidate)) {
        seen.add(candidate);
        output.push(candidate);
      }
    }
  }
  return output;
}

export function estimateClues(clues: string[], rules: ClueRuleOptions): ClueEstimate {
  const normalized = normalizeClues(clues);
  if (normalized.length === 0) {
    return {
      estimatedCount: 0,
      exceedsWarning: false,
      exceedsCap: false,
      warningThreshold: CLUE_WARNING_THRESHOLD,
      capLimit: CLUE_HARD_CAP,
      preview: [],
    };
  }

  const theoreticalCount = theoreticalVariantUpperBound(clues, rules);
  let estimatedCount = theoreticalCount;
  let preview: string[];

  if (theoreticalCount <= CLUE_HARD_CAP) {
    // Below the cap exact deduplication is affordable and bounded, so the
    // estimate shown in the UI is the real number of unique candidates.
    const exact = scanCandidates(clues, rules, CLUE_HARD_CAP);
    estimatedCount = exact.count;
    preview = exact.preview;
  } else {
    // Above the cap there is no reason to enumerate a hundred thousand strings
    // just to display a warning. The arithmetic count is intentionally a
    // pre-dedupe estimate, while generation remains exactly deduped and capped.
    preview = scanCandidates(clues, rules, CLUE_PREVIEW_COUNT).preview;
  }

  return {
    estimatedCount,
    exceedsWarning: estimatedCount > CLUE_WARNING_THRESHOLD,
    exceedsCap: theoreticalCount > CLUE_HARD_CAP,
    warningThreshold: CLUE_WARNING_THRESHOLD,
    capLimit: CLUE_HARD_CAP,
    preview,
  };
}
