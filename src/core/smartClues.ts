import type { SmartCluesConfig } from "./types.ts";

export const SMART_CLUES_MAX_CANDIDATES = 250_000;

export const DEFAULT_SMART_CLUES_CONFIG: SmartCluesConfig = {
  words: [],
  dates: [],
  numbers: [],
  caseVariants: true,
  combineWithSeparators: true,
  commonSuffixes: true,
  trailingDigitsMax: 0,
  advancedVariants: false,
};

const SEPARATORS = ["", "_", ".", "-", "@"] as const;
const COMMON_SUFFIXES = [
  "123",
  "1234",
  "123456",
  "1",
  "01",
  "666",
  "888",
  "520",
  "000",
  "2020",
  "2021",
  "2022",
  "2023",
  "2024",
  "2025",
  "2026",
  "!",
  "@",
  "#",
  "123!",
  "@123",
] as const;

export interface SmartCluesResult {
  candidates: string[];
  totalCount: number;
  capped: boolean;
  preview: string[];
  expandedDates: string[];
  expandedNumbers: string[];
}

function addUnique(list: string[], seen: Set<string>, value: string): void {
  const trimmed = value.trim();
  if (!trimmed || seen.has(trimmed)) return;
  seen.add(trimmed);
  list.push(trimmed);
}

/**
 * Expand human date / birthday inputs such as "19980520", "1998-05-20",
 * "1998/5/20", or "0520" into common password tokens ordered by frequency.
 */
export function expandDateTokens(rawDates: readonly string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawDates) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const digitsOnly = cleaned.replace(/[^\d]/g, "");

    // Full 8-digit YYYYMMDD
    const sepMatch = cleaned.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    let yyyy = "";
    let mm = "";
    let dd = "";

    if (sepMatch) {
      yyyy = sepMatch[1];
      mm = sepMatch[2].padStart(2, "0");
      dd = sepMatch[3].padStart(2, "0");
    } else if (/^\d{8}$/.test(digitsOnly)) {
      yyyy = digitsOnly.slice(0, 4);
      mm = digitsOnly.slice(4, 6);
      dd = digitsOnly.slice(6, 8);
    } else if (/^\d{6}$/.test(digitsOnly)) {
      // Could be YYMMDD or YYYYMM
      const first2 = Number(digitsOnly.slice(0, 2));
      if (first2 >= 19 && first2 <= 20) {
        addUnique(out, seen, digitsOnly);
        addUnique(out, seen, digitsOnly.slice(0, 4));
        addUnique(out, seen, digitsOnly.slice(2));
      } else {
        addUnique(out, seen, digitsOnly);
        addUnique(out, seen, digitsOnly.slice(2));
        addUnique(out, seen, digitsOnly.slice(0, 2));
      }
      continue;
    } else if (/^\d{4}$/.test(digitsOnly)) {
      addUnique(out, seen, digitsOnly);
      if (digitsOnly.startsWith("0")) {
        addUnique(out, seen, digitsOnly.slice(1));
      }
      addUnique(out, seen, digitsOnly.slice(2));
      continue;
    } else if (digitsOnly) {
      addUnique(out, seen, digitsOnly);
      continue;
    }

    if (yyyy && mm && dd) {
      const yy = yyyy.slice(2);
      const mNoPad = String(Number(mm));
      const dNoPad = String(Number(dd));
      // Most common birthday formats in passwords
      addUnique(out, seen, `${yyyy}${mm}${dd}`);
      addUnique(out, seen, `${yy}${mm}${dd}`);
      addUnique(out, seen, `${mm}${dd}`);
      if (mm.startsWith("0")) addUnique(out, seen, `${mNoPad}${dd}`);
      if (mNoPad !== mm || dNoPad !== dd) addUnique(out, seen, `${yyyy}${mNoPad}${dNoPad}`);
      addUnique(out, seen, yyyy);
      addUnique(out, seen, yy);
      addUnique(out, seen, `${yyyy}${mm}`);
      addUnique(out, seen, `${mm}${dd}${yy}`);
      addUnique(out, seen, `${yyyy}.${mm}.${dd}`);
      addUnique(out, seen, `${yyyy}-${mm}-${dd}`);
    }
  }

  return out;
}

/**
 * Expand phone numbers, QQ numbers, or numeric fragments into full token + tail slices.
 */
export function expandNumberTokens(rawNumbers: readonly string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawNumbers) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    addUnique(out, seen, cleaned);
    const digitsOnly = cleaned.replace(/[^\d]/g, "");
    if (digitsOnly && digitsOnly !== cleaned) {
      addUnique(out, seen, digitsOnly);
    }
    if (digitsOnly.length >= 6) {
      addUnique(out, seen, digitsOnly.slice(-4));
      addUnique(out, seen, digitsOnly.slice(-6));
      if (digitsOnly.length === 11) {
        addUnique(out, seen, digitsOnly.slice(0, 3));
      }
    }
  }

  return out;
}

function wordCaseForms(word: string, includeCaseVariants: boolean): string[] {
  const forms: string[] = [word];
  if (!includeCaseVariants) return forms;
  const lower = word.toLowerCase();
  const cap = lower ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
  const upper = word.toUpperCase();
  for (const variant of [lower, cap, upper]) {
    if (!forms.includes(variant)) forms.push(variant);
  }
  return forms;
}

function leetTransform(word: string): string {
  return word
    .replace(/a/gi, "4")
    .replace(/e/gi, "3")
    .replace(/i/gi, "1")
    .replace(/o/gi, "0")
    .replace(/s/gi, "5");
}

function parseTokenList(items: readonly string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    for (const piece of item.split(/[\s,，;；]+/)) {
      const trimmed = piece.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

/**
 * Build a priority-ordered, deduplicated candidate list from human memory clues:
 * words/pinyin, birthdays/dates, numbers/phones, separators, common suffixes,
 * optional leet/duplicate/reverse transforms, and optional trailing unknown digits.
 */
export function generateSmartClues(
  config: SmartCluesConfig,
  maxCandidates = SMART_CLUES_MAX_CANDIDATES,
): SmartCluesResult {
  const words = parseTokenList(config.words);
  const expandedDates = expandDateTokens(parseTokenList(config.dates));
  const expandedNumbers = expandNumberTokens(parseTokenList(config.numbers));
  const numericTokens: string[] = [];
  const numericSeen = new Set<string>();
  for (const t of [...expandedDates, ...expandedNumbers]) {
    if (!numericSeen.has(t)) {
      numericSeen.add(t);
      numericTokens.push(t);
    }
  }

  const candidates: string[] = [];
  const seen = new Set<string>();
  let capped = false;

  const push = (value: string): boolean => {
    if (!value || seen.has(value)) return true;
    if (candidates.length >= maxCandidates) {
      capped = true;
      return false;
    }
    seen.add(value);
    candidates.push(value);
    return true;
  };

  // Tier 1: Direct words + case variants
  const expandedWords: string[] = [];
  const expandedWordSeen = new Set<string>();
  for (const word of words) {
    for (const form of wordCaseForms(word, config.caseVariants)) {
      if (!expandedWordSeen.has(form)) {
        expandedWordSeen.add(form);
        expandedWords.push(form);
      }
      if (!push(form)) break;
    }
    if (capped) break;
  }

  // Tier 2: Direct expanded dates & numbers
  if (!capped) {
    for (const num of numericTokens) {
      if (!push(num)) break;
    }
  }

  // Tier 3: Highest-probability Word + Date/Number direct combinations (no separator first)
  if (!capped && config.combineWithSeparators && expandedWords.length > 0 && numericTokens.length > 0) {
    for (const sep of SEPARATORS) {
      for (const word of expandedWords) {
        for (const num of numericTokens) {
          if (!push(`${word}${sep}${num}`)) break;
          if (!push(`${num}${sep}${word}`)) break;
        }
        if (capped) break;
      }
      if (capped) break;
    }
  }

  // Tier 4: Word + Word pairwise combinations (e.g. ["zhangsan", "abc"] -> zhangsanabc, zhangsan_abc)
  if (!capped && config.combineWithSeparators && expandedWords.length > 1) {
    const cappedWords = expandedWords.slice(0, 24);
    for (const sep of SEPARATORS) {
      for (let i = 0; i < cappedWords.length; i += 1) {
        for (let j = 0; j < cappedWords.length; j += 1) {
          if (i === j) continue;
          if (!push(`${cappedWords[i]}${sep}${cappedWords[j]}`)) break;
        }
        if (capped) break;
      }
      if (capped) break;
    }
  }

  // Tier 5: Common suffixes on words (and on dates/numbers if no words provided)
  if (!capped && config.commonSuffixes) {
    const targets = expandedWords.length > 0 ? expandedWords : numericTokens;
    for (const base of targets) {
      for (const suffix of COMMON_SUFFIXES) {
        if (!push(`${base}${suffix}`)) break;
      }
      if (capped) break;
    }
    // Also word + date/number + common trailing symbol (! / @ / #)
    if (!capped && expandedWords.length > 0 && numericTokens.length > 0) {
      for (const word of expandedWords.slice(0, 12)) {
        for (const num of numericTokens.slice(0, 12)) {
          for (const sym of ["!", "@", "#"]) {
            if (!push(`${word}${num}${sym}`)) break;
          }
          if (capped) break;
        }
        if (capped) break;
      }
    }
  }

  // Tier 6: Advanced variants (leet, duplicate, reverse)
  if (!capped && config.advancedVariants && words.length > 0) {
    for (const word of words) {
      const variants = [
        leetTransform(word),
        leetTransform(word).charAt(0).toUpperCase() + leetTransform(word).slice(1),
        `${word}${word}`,
        Array.from(word).reverse().join(""),
      ];
      for (const v of variants) {
        if (!push(v)) break;
        if (config.commonSuffixes) {
          for (const s of ["123", "!", "@", "2024", "2025", "2026"]) {
            if (!push(`${v}${s}`)) break;
          }
        }
        if (capped) break;
      }
      if (capped) break;
    }
  }

  // Tier 7: Trailing unknown digits (e.g. "abc" + 0..9999)
  const trailingMax = Math.max(0, Math.min(4, Math.floor(config.trailingDigitsMax || 0)));
  if (!capped && trailingMax > 0 && expandedWords.length > 0) {
    const bases = expandedWords.slice(0, 16);
    for (let digits = 1; digits <= trailingMax; digits += 1) {
      const limit = 10 ** digits;
      for (const base of bases) {
        for (let n = 0; n < limit; n += 1) {
          const suffix = String(n).padStart(digits, "0");
          if (!push(`${base}${suffix}`)) break;
        }
        if (capped) break;
      }
      if (capped) break;
    }
  }

  return {
    candidates,
    totalCount: candidates.length,
    capped,
    preview: candidates.slice(0, 14),
    expandedDates,
    expandedNumbers,
  };
}
