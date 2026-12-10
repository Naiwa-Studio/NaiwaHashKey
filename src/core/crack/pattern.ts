import type { PatternAttackConfig, PatternSegment } from "../types.ts";
import { MASK_SYMBOL_CHARSET, PRINTABLE_ASCII_CHARSET, parseMask } from "./generators.ts";

const DIGITS = "0123456789";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const MAX_PATTERN_TOTAL_ESTIMATE = 10_000_000n;

interface CompiledSlot {
  size: bigint;
  at(index: bigint): string;
}

interface CompiledSequence {
  slots: CompiledSlot[];
  keyspace: bigint;
}

function uniqueChars(value: string): string[] {
  return Array.from(new Set(Array.from(value)));
}

function compileLiteralSlot(value: string, optional = false): CompiledSlot {
  const choices = optional ? ["", value] : [value];
  return compileChoiceSlot(choices);
}

function compileChoiceSlot(rawChoices: string[], optional = false): CompiledSlot {
  const unique: string[] = [];
  const seen = new Set<string>();
  const source = optional ? ["", ...rawChoices] : rawChoices;
  for (const item of source) {
    if (!seen.has(item)) {
      seen.add(item);
      unique.push(item);
    }
  }
  if (unique.length === 0) unique.push("");
  return {
    size: BigInt(unique.length),
    at(index: bigint): string {
      return unique[Number(index)] ?? "";
    },
  };
}

function compileRangeSlot(start: number, end: number, pad = 0, optional = false): CompiledSlot {
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    throw new Error("range 段必须提供整数起止值。");
  }
  const lo = Math.min(start, end);
  const hi = Math.max(start, end);
  const span = BigInt(hi - lo + 1);
  if (span > 1_000_000n) {
    throw new Error("单个 range 跨度不能超过 1,000,000。");
  }
  const padWidth = Number.isInteger(pad) && pad > 0 ? Math.min(16, pad) : 0;
  const total = optional ? span + 1n : span;
  return {
    size: total,
    at(index: bigint): string {
      if (optional && index === 0n) return "";
      const offset = optional ? index - 1n : index;
      const num = lo + Number(offset);
      const raw = String(num);
      return padWidth > 0 && num >= 0 ? raw.padStart(padWidth, "0") : raw;
    },
  };
}

function compileMaskSlot(
  mask: string,
  customs: { custom1?: string; custom2?: string; custom3?: string; custom4?: string },
  optional = false,
): CompiledSlot {
  const parsed = parseMask({
    mask,
    custom1: customs.custom1 ?? "",
    custom2: customs.custom2 ?? "",
    custom3: customs.custom3 ?? "",
    custom4: customs.custom4 ?? "",
  });
  if (parsed.error) throw new Error(parsed.error);
  const positions = parsed.tokens.map((t) => Array.from(t.charset ?? t.literal ?? ""));
  const maskSize = parsed.keyspace;
  const total = optional ? maskSize + 1n : maskSize;

  return {
    size: total,
    at(index: bigint): string {
      if (optional && index === 0n) return "";
      let rem = optional ? index - 1n : index;
      const chars = new Array<string>(positions.length);
      for (let i = positions.length - 1; i >= 0; i -= 1) {
        const pool = positions[i];
        const radix = BigInt(pool.length);
        chars[i] = pool[Number(rem % radix)] ?? "";
        rem /= radix;
      }
      return chars.join("");
    },
  };
}

function compileCharsRangeSlot(charsRaw: string, minLength: number, maxLength: number): CompiledSlot {
  const pool = uniqueChars(charsRaw);
  if (pool.length === 0) throw new Error("chars 段的字符集不能为空。");
  if (!Number.isInteger(minLength) || !Number.isInteger(maxLength) || minLength < 0 || maxLength > 16 || minLength > maxLength) {
    throw new Error("chars 段长度需满足 0 ≤ minLength ≤ maxLength ≤ 16。");
  }
  const radix = BigInt(pool.length);
  const buckets: Array<{ len: number; count: bigint }> = [];
  let total = 0n;
  for (let len = minLength; len <= maxLength; len += 1) {
    const count = len === 0 ? 1n : radix ** BigInt(len);
    buckets.push({ len, count });
    total += count;
  }
  return {
    size: total,
    at(index: bigint): string {
      let rem = index;
      for (const bucket of buckets) {
        if (rem < bucket.count) {
          if (bucket.len === 0) return "";
          const out = new Array<string>(bucket.len);
          for (let i = bucket.len - 1; i >= 0; i -= 1) {
            out[i] = pool[Number(rem % radix)] ?? "";
            rem /= radix;
          }
          return out.join("");
        }
        rem -= bucket.count;
      }
      return "";
    },
  };
}

function compileSegment(seg: PatternSegment): CompiledSlot {
  if (typeof seg === "string") {
    return compileLiteralSlot(seg);
  }
  if (Array.isArray(seg)) {
    if (seg.some((item) => typeof item !== "string")) {
      throw new Error("字符串选项数组只能包含字符串。");
    }
    return compileChoiceSlot(seg);
  }
  if ("literal" in seg) {
    return compileLiteralSlot(seg.literal, Boolean(seg.optional));
  }
  if ("choices" in seg) {
    if (!Array.isArray(seg.choices) || seg.choices.some((item) => typeof item !== "string")) {
      throw new Error("choices 段必须为字符串数组。");
    }
    return compileChoiceSlot(seg.choices, Boolean(seg.optional));
  }
  if ("mask" in seg) {
    return compileMaskSlot(seg.mask, seg, Boolean(seg.optional));
  }
  if ("range" in seg) {
    if (!Array.isArray(seg.range) || seg.range.length !== 2) {
      throw new Error("range 段必须为 [start, end] 二元组。");
    }
    return compileRangeSlot(seg.range[0], seg.range[1], seg.pad ?? 0, Boolean(seg.optional));
  }
  if ("chars" in seg) {
    return compileCharsRangeSlot(seg.chars, seg.minLength, seg.maxLength);
  }
  throw new Error("不支持的 pattern segment 类型。");
}

function expandCharClass(raw: string): string[] {
  const chars = Array.from(raw);
  const out: string[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    if (i + 2 < chars.length && chars[i + 1] === "-") {
      const startCode = chars[i].codePointAt(0)!;
      const endCode = chars[i + 2].codePointAt(0)!;
      if (endCode >= startCode && endCode - startCode <= 256) {
        for (let c = startCode; c <= endCode; c += 1) out.push(String.fromCodePoint(c));
        i += 2;
        continue;
      }
    }
    out.push(chars[i]);
  }
  return Array.from(new Set(out));
}

function compileAlternativeText(alt: string): CompiledSequence {
  const slots: CompiledSlot[] = [];
  const chars = Array.from(alt);
  let literalBuf = "";
  const flushLiteral = () => {
    if (literalBuf.length > 0) {
      slots.push(compileLiteralSlot(literalBuf));
      literalBuf = "";
    }
  };

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (ch === "\\" && i + 1 < chars.length) {
      literalBuf += chars[++i];
      continue;
    }
    if (ch === "?" && i + 1 < chars.length) {
      const next = chars[i + 1];
      if (next === "?") {
        literalBuf += "?";
        i += 1;
        continue;
      }
      if (next === "d") { flushLiteral(); slots.push(compileChoiceSlot(Array.from(DIGITS))); i += 1; continue; }
      if (next === "l") { flushLiteral(); slots.push(compileChoiceSlot(Array.from(LOWER))); i += 1; continue; }
      if (next === "u") { flushLiteral(); slots.push(compileChoiceSlot(Array.from(UPPER))); i += 1; continue; }
      if (next === "s") { flushLiteral(); slots.push(compileChoiceSlot(Array.from(MASK_SYMBOL_CHARSET))); i += 1; continue; }
      if (next === "a") { flushLiteral(); slots.push(compileChoiceSlot(Array.from(PRINTABLE_ASCII_CHARSET))); i += 1; continue; }
    }
    if (ch === "[") {
      const closeIdx = chars.indexOf("]", i + 1);
      if (closeIdx > i + 1) {
        flushLiteral();
        const classContent = chars.slice(i + 1, closeIdx).join("");
        slots.push(compileChoiceSlot(expandCharClass(classContent)));
        i = closeIdx;
        continue;
      }
    }
    literalBuf += ch;
  }
  flushLiteral();
  if (slots.length === 0) slots.push(compileLiteralSlot(""));
  let keyspace = 1n;
  for (const slot of slots) keyspace *= slot.size;
  return { slots, keyspace };
}

function sequenceAt(seq: CompiledSequence, index: bigint): string {
  let rem = index;
  const parts = new Array<string>(seq.slots.length);
  for (let i = seq.slots.length - 1; i >= 0; i -= 1) {
    const slot = seq.slots[i];
    parts[i] = slot.at(rem % slot.size);
    rem /= slot.size;
  }
  return parts.join("");
}

/**
 * Parse an inline brace/mask expression such as:
 *   "{abd,Abd,ABD}{12,@,}{,?d?d}"
 *   "naiwa[0-9][0-9]"
 *   "{zhangsan,zs}{1998,98,0520}{!,@,}"
 */
export function parsePatternExpression(expression: string): CompiledSequence {
  if (!expression || expression.length > 256) {
    throw new Error("pattern 表达式不能为空且长度不能超过 256 个字符。");
  }
  const slots: CompiledSlot[] = [];
  const chars = Array.from(expression);
  let i = 0;

  while (i < chars.length) {
    if (chars[i] === "{") {
      const closeIdx = chars.indexOf("}", i + 1);
      if (closeIdx === -1) {
        throw new Error(`pattern 表达式缺少闭合的 '}'：${expression}`);
      }
      const inside = chars.slice(i + 1, closeIdx).join("");
      const alternatives = inside.split(",").map((alt) => compileAlternativeText(alt));
      let total = 0n;
      for (const alt of alternatives) total += alt.keyspace;
      slots.push({
        size: total,
        at(index: bigint): string {
          let rem = index;
          for (const alt of alternatives) {
            if (rem < alt.keyspace) return sequenceAt(alt, rem);
            rem -= alt.keyspace;
          }
          return "";
        },
      });
      i = closeIdx + 1;
      continue;
    }

    // Consume plain/mask/char-class chunk until next '{'
    let chunk = "";
    while (i < chars.length && chars[i] !== "{") {
      if (chars[i] === "\\" && i + 1 < chars.length) {
        chunk += chars[i] + chars[i + 1];
        i += 2;
      } else {
        chunk += chars[i];
        i += 1;
      }
    }
    const seq = compileAlternativeText(chunk);
    slots.push(...seq.slots);
  }

  if (slots.length === 0) slots.push(compileLiteralSlot(""));
  let keyspace = 1n;
  for (const slot of slots) keyspace *= slot.size;
  return { slots, keyspace };
}

function compilePatternConfig(config: PatternAttackConfig): CompiledSequence[] {
  const sequences: CompiledSequence[] = [];
  if (Array.isArray(config.segments) && config.segments.length > 0) {
    const slots = config.segments.map(compileSegment);
    let keyspace = 1n;
    for (const slot of slots) keyspace *= slot.size;
    sequences.push({ slots, keyspace });
  }
  if (Array.isArray(config.patterns) && config.patterns.length > 0) {
    for (const expr of config.patterns) {
      if (typeof expr !== "string" || expr.trim().length === 0) continue;
      sequences.push(parsePatternExpression(expr.trim()));
    }
  }
  if (sequences.length === 0) {
    throw new Error("pattern 模式需要至少提供 segments 或 patterns。");
  }
  return sequences;
}

export function estimatePatternKeyspace(config: PatternAttackConfig): bigint {
  const sequences = compilePatternConfig(config);
  let total = 0n;
  for (const seq of sequences) total += seq.keyspace;
  return total;
}

export function* iteratePatternCandidates(config: PatternAttackConfig, skip = 0n): Generator<string> {
  const sequences = compilePatternConfig(config);
  let remainingSkip = skip > 0n ? skip : 0n;
  const seen = new Set<string>();
  const DEDUPE_CAP = 200_000;

  for (const seq of sequences) {
    if (remainingSkip >= seq.keyspace) {
      remainingSkip -= seq.keyspace;
      continue;
    }
    for (let idx = remainingSkip; idx < seq.keyspace; idx += 1n) {
      const candidate = sequenceAt(seq, idx);
      if (seen.has(candidate)) continue;
      if (seen.size < DEDUPE_CAP) seen.add(candidate);
      yield candidate;
    }
    remainingSkip = 0n;
  }
}
