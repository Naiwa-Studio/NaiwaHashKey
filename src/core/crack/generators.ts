import type {
  AttackSpec,
  BruteForceConfig,
  MaskAttackConfig,
  RulePresetId,
  RulesAttackConfig,
} from "../types.ts";

const DIGITS = "0123456789";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const MASK_SYMBOL_CHARSET = " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";
export const PRINTABLE_ASCII_CHARSET = (() => {
  let output = "";
  for (let code = 32; code <= 126; code += 1) output += String.fromCharCode(code);
  return output;
})();

const PREVIEW_COUNT = 12;
const MAX_MASK_LENGTH = 64;
export const MAX_BRUTE_LENGTH = 16;

interface MaskToken {
  literal?: string;
  charset?: string;
}

export interface MaskAnalysis {
  tokens: MaskToken[];
  keyspace: bigint;
  preview: string[];
  error: string | null;
}

export interface BruteForceEstimate {
  charset: string;
  charsetSize: number;
  keyspace: bigint;
  preview: string[];
  error: string | null;
}

export interface RulesEstimate {
  estimatedTotal: bigint;
  previewRows: Array<{ base: string; samples: string[] }>;
}

function codePoints(value: string): string[] {
  return Array.from(value);
}

function uniqueOrdered(value: string): string {
  return Array.from(new Set(codePoints(value))).join("");
}

function maskCharset(token: string, config: MaskAttackConfig): string | null | undefined {
  switch (token) {
    case "d": return DIGITS;
    case "l": return LOWER;
    case "u": return UPPER;
    case "s": return MASK_SYMBOL_CHARSET;
    case "a": return PRINTABLE_ASCII_CHARSET;
    case "1": return config.custom1;
    case "2": return config.custom2;
    case "3": return config.custom3;
    case "4": return config.custom4;
    default: return null;
  }
}

export function parseMask(config: MaskAttackConfig): MaskAnalysis {
  const chars = codePoints(config.mask);
  const tokens: MaskToken[] = [];
  let error: string | null = null;

  if (chars.length > MAX_MASK_LENGTH) {
    error = `掩码长度不能超过 ${MAX_MASK_LENGTH} 个字符，以免生成失控的候选空间。`;
  }

  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    if (char !== "?") {
      tokens.push({ literal: char });
      continue;
    }
    if (index + 1 >= chars.length) {
      error ??= "掩码末尾存在未完成的 ? 占位符；如需字面问号请使用 ??。";
      break;
    }
    const token = chars[++index];
    if (token === "?") {
      tokens.push({ literal: "?" });
      continue;
    }
    const charset = maskCharset(token, config);
    if (charset === null) {
      error ??= `不支持的掩码占位符 ?${token}；支持 ?d ?l ?u ?s ?a ?1 ?2 ?3 ?4 以及 ??。`;
      continue;
    }
    if (charset === undefined || codePoints(charset).length === 0) {
      error ??= `掩码引用了自定义字符集 ?${token}，但对应字符集为空。`;
      continue;
    }
    tokens.push({ charset });
  }

  let keyspace = error ? 0n : 1n;
  for (const token of tokens) keyspace *= BigInt(codePoints(token.charset ?? "x").length);
  if (error) keyspace = 0n;

  return { tokens, keyspace, preview: [...takeStrings(iterateTokens(tokens), PREVIEW_COUNT)], error };
}

function* takeStrings(iterator: Iterable<string>, count: number): Generator<string> {
  let yielded = 0;
  for (const value of iterator) {
    if (yielded++ >= count) return;
    yield value;
  }
}

function* iterateTokens(tokens: MaskToken[], skip = 0n): Generator<string> {
  if (tokens.length === 0) {
    if (skip === 0n) yield "";
    return;
  }
  const positions = tokens.map((token) => codePoints(token.charset ?? token.literal ?? ""));
  const indices = new Uint32Array(positions.length);
  if (skip > 0n) {
    let rem = skip;
    for (let index = positions.length - 1; index >= 0; index -= 1) {
      const radix = BigInt(positions[index].length);
      if (radix === 0n) return;
      indices[index] = Number(rem % radix);
      rem /= radix;
    }
    if (rem > 0n) return;
  }
  for (;;) {
    let output = "";
    for (let index = 0; index < positions.length; index += 1) output += positions[index][indices[index]];
    yield output;
    let position = positions.length - 1;
    while (position >= 0) {
      indices[position] += 1;
      if (indices[position] < positions[position].length) break;
      indices[position] = 0;
      position -= 1;
    }
    if (position < 0) return;
  }
}

export function* iterateMask(config: MaskAttackConfig, skip = 0n): Generator<string> {
  const analysis = parseMask(config);
  if (analysis.error) throw new Error(analysis.error);
  if (skip < 0n || skip >= analysis.keyspace) return;
  yield* iterateTokens(analysis.tokens, skip);
}

function bruteForceCharset(config: BruteForceConfig): string {
  let charset = "";
  if (config.digits) charset += DIGITS;
  if (config.lower) charset += LOWER;
  if (config.upper) charset += UPPER;
  if (config.symbols) charset += MASK_SYMBOL_CHARSET;
  charset += config.customChars;
  return uniqueOrdered(charset);
}

function analyzeBruteForce(config: BruteForceConfig): { charset: string; charsetChars: string[]; error: string | null } {
  const charset = bruteForceCharset(config);
  const charsetChars = codePoints(charset);
  let error: string | null = null;
  if (!Number.isInteger(config.minLength) || !Number.isInteger(config.maxLength)) {
    error = "暴力枚举长度必须是整数。";
  } else if (config.minLength < 1 || config.maxLength > MAX_BRUTE_LENGTH || config.minLength > config.maxLength) {
    error = `暴力枚举长度需满足 1 ≤ 最小长度 ≤ 最大长度 ≤ ${MAX_BRUTE_LENGTH}。`;
  } else if (charsetChars.length === 0) {
    error = "暴力枚举至少需要 1 个候选字符。";
  }
  return { charset, charsetChars, error };
}

export function estimateBruteForce(config: BruteForceConfig): BruteForceEstimate {
  const analysis = analyzeBruteForce(config);
  let keyspace = 0n;
  if (!analysis.error) {
    const size = BigInt(analysis.charsetChars.length);
    for (let length = config.minLength; length <= config.maxLength; length += 1) {
      keyspace += size ** BigInt(length);
    }
  }
  const preview: string[] = [];
  if (!analysis.error) {
    for (let length = config.minLength; length <= config.maxLength && preview.length < PREVIEW_COUNT; length += 1) {
      preview.push(...takeStrings(enumerateLength(analysis.charsetChars, length), PREVIEW_COUNT - preview.length));
    }
  }
  return { charset: analysis.charset, charsetSize: analysis.charsetChars.length, keyspace, preview, error: analysis.error };
}

function* enumerateLength(charset: string[], length: number, skip = 0n): Generator<string> {
  if (length === 0) {
    if (skip === 0n) yield "";
    return;
  }
  const indices = new Uint32Array(length);
  if (skip > 0n) {
    const radix = BigInt(charset.length);
    if (radix === 0n) return;
    let rem = skip;
    for (let index = length - 1; index >= 0; index -= 1) {
      indices[index] = Number(rem % radix);
      rem /= radix;
    }
    if (rem > 0n) return;
  }
  for (;;) {
    let output = "";
    for (let index = 0; index < length; index += 1) output += charset[indices[index]];
    yield output;
    let position = length - 1;
    while (position >= 0) {
      indices[position] += 1;
      if (indices[position] < charset.length) break;
      indices[position] = 0;
      position -= 1;
    }
    if (position < 0) return;
  }
}

export function* iterateBruteForce(config: BruteForceConfig, skip = 0n): Generator<string> {
  const analysis = analyzeBruteForce(config);
  if (analysis.error) throw new Error(analysis.error);
  let remainingSkip = skip > 0n ? skip : 0n;
  const radix = BigInt(analysis.charsetChars.length);
  for (let length = config.minLength; length <= config.maxLength; length += 1) {
    const bucketSize = radix ** BigInt(length);
    if (remainingSkip >= bucketSize) {
      remainingSkip -= bucketSize;
      continue;
    }
    yield* enumerateLength(analysis.charsetChars, length, remainingSkip);
    remainingSkip = 0n;
  }
}

const RULE_ORDER = [
  "capitalize",
  "upper",
  "lower",
  "reverse",
  "duplicate",
  "appendDigits",
  "appendYears",
  "appendSymbols",
  "leet",
] as const;

const DIGIT_SUFFIXES = ["1", "123", "1234", "666", "888"];
const YEAR_SUFFIXES = ["2020", "2021", "2022", "2023", "2024", "2025", "2026", "99", "00"];
const SYMBOL_SUFFIXES = ["!", "@", "#", "?", "123!"];

function hashcatAppendRule(suffix: string): string {
  return Array.from(suffix, (char) => `$${char}`).join(" ");
}

/** Hashcat rule-file lines whose transformations mirror NaiwaHashKey's browser rules one-for-one. */
export function hashcatRuleLines(config: RulesAttackConfig): string[] {
  const knownRules = new Set<string>(RULE_ORDER);
  for (const rule of config.enabledRules) {
    if (!knownRules.has(rule)) throw new Error(`不支持的规则预设：${String(rule)}`);
  }
  const lines: string[] = [];
  if (config.includeOriginal) lines.push(":");
  const enabled = new Set(config.enabledRules);
  for (const rule of RULE_ORDER) {
    if (!enabled.has(rule)) continue;
    switch (rule satisfies RulePresetId) {
      case "capitalize": lines.push("c"); break;
      case "upper": lines.push("u"); break;
      case "lower": lines.push("l"); break;
      case "reverse": lines.push("r"); break;
      case "duplicate": lines.push("d"); break;
      case "appendDigits": lines.push(...DIGIT_SUFFIXES.map(hashcatAppendRule)); break;
      case "appendYears": lines.push(...YEAR_SUFFIXES.map(hashcatAppendRule)); break;
      case "appendSymbols": lines.push(...SYMBOL_SUFFIXES.map(hashcatAppendRule)); break;
      case "leet": lines.push("sa4 sA4 se3 sE3 si1 sI1 so0 sO0 ss5 sS5"); break;
    }
  }
  return lines;
}

function* ruleVariants(base: string, config: RulesAttackConfig): Generator<string> {
  if (config.includeOriginal) yield base;
  const enabled = new Set(config.enabledRules);
  for (const rule of RULE_ORDER) {
    if (!enabled.has(rule)) continue;
    switch (rule) {
      case "capitalize":
        yield base ? base.charAt(0).toUpperCase() + base.slice(1).toLowerCase() : base;
        break;
      case "upper": yield base.toUpperCase(); break;
      case "lower": yield base.toLowerCase(); break;
      case "reverse": yield codePoints(base).reverse().join(""); break;
      case "duplicate": yield base + base; break;
      case "appendDigits": for (const suffix of DIGIT_SUFFIXES) yield base + suffix; break;
      case "appendYears": for (const suffix of YEAR_SUFFIXES) yield base + suffix; break;
      case "appendSymbols": for (const suffix of SYMBOL_SUFFIXES) yield base + suffix; break;
      case "leet": yield base.replace(/a/giu, "4").replace(/e/giu, "3").replace(/i/giu, "1").replace(/o/giu, "0").replace(/s/giu, "5"); break;
    }
  }
}

function* dedupedRuleVariants(base: string, config: RulesAttackConfig): Generator<string> {
  const seen = new Set<string>();
  for (const candidate of ruleVariants(base, config)) {
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    yield candidate;
  }
}

export const RULES_GLOBAL_DEDUPE_CAP = 200_000;

function acceptGloballyUnique(seen: Set<string>, candidate: string): boolean {
  if (seen.has(candidate)) return false;
  if (seen.size < RULES_GLOBAL_DEDUPE_CAP) seen.add(candidate);
  return true;
}

export function* iterateRules(baseWords: Iterable<string>, config: RulesAttackConfig, skip = 0n): Generator<string> {
  const globalSeen = new Set<string>();
  let skipped = 0n;
  for (const base of baseWords) {
    for (const candidate of dedupedRuleVariants(base, config)) {
      if (!acceptGloballyUnique(globalSeen, candidate)) continue;
      if (skipped < skip) {
        skipped += 1n;
        continue;
      }
      yield candidate;
    }
  }
}

export function estimateRules(baseWords: readonly string[], config: RulesAttackConfig): RulesEstimate {
  let estimatedTotal = 0n;
  const globalSeen = new Set<string>();
  const previewRows: RulesEstimate["previewRows"] = [];
  for (const base of baseWords) {
    const samples: string[] = [];
    let count = 0n;
    for (const candidate of dedupedRuleVariants(base, config)) {
      if (!acceptGloballyUnique(globalSeen, candidate)) continue;
      count += 1n;
      if (previewRows.length < 3 && samples.length < 6) samples.push(candidate);
    }
    estimatedTotal += count;
    if (previewRows.length < 3 && samples.length > 0) previewRows.push({ base, samples });
  }
  return { estimatedTotal, previewRows };
}

export function* iterateAttackCandidates(attack: AttackSpec, skip = 0n): Generator<string> {
  const safeSkip = skip > 0n ? skip : 0n;
  switch (attack.mode) {
    case "dictionary": {
      const start = safeSkip > BigInt(attack.candidates.length) ? attack.candidates.length : Number(safeSkip);
      for (let i = start; i < attack.candidates.length; i += 1) {
        yield attack.candidates[i];
      }
      return;
    }
    case "mask": yield* iterateMask(attack.config, safeSkip); return;
    case "bruteforce": yield* iterateBruteForce(attack.config, safeSkip); return;
    case "rules": yield* iterateRules(attack.baseWords, attack.config, safeSkip); return;
    default: throw new Error("不支持的攻击模式");
  }
}

export function estimateAttackKeyspace(attack: AttackSpec): bigint {
  switch (attack.mode) {
    case "dictionary": return BigInt(attack.candidates.length);
    case "mask": {
      const analysis = parseMask(attack.config);
      if (analysis.error) throw new Error(analysis.error);
      return analysis.keyspace;
    }
    case "bruteforce": {
      const estimate = estimateBruteForce(attack.config);
      if (estimate.error) throw new Error(estimate.error);
      return estimate.keyspace;
    }
    case "rules": return estimateRules(attack.baseWords, attack.config).estimatedTotal;
    default: throw new Error("不支持的攻击模式");
  }
}
