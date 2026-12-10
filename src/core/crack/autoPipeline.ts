import type { AttackSpec, MaskAttackConfig, PatternAttackConfig, PatternSegment } from "../types.ts";
import { BUILTIN_WORDLISTS } from "../wordlist.ts";
import { estimateAttackKeyspace } from "./generators.ts";
import { estimatePatternKeyspace, iteratePatternCandidates } from "./pattern.ts";

/** Common Chinese & international netdisk unzip codes and weak passwords tried first. */
const COMMON_UNZIP_CODES = [
  "123456",
  "1234",
  "0000",
  "666666",
  "888888",
  "12345678",
  "123456789",
  "111111",
  "000000",
  "123123",
  "6666",
  "8888",
  "5201314",
  "12345",
  "1234567",
  "1234567890",
  "password",
  "admin",
  "qwerty",
  "abc123",
  "1111",
  "2222",
  "520",
  "666",
  "888",
  "123",
  "0",
  "1",
  "2024",
  "2025",
  "2026",
  "2023",
  "pan",
  "baidu",
  "quark",
  "aliyun",
  "share",
  "unzip",
  "zip",
  "rar",
  "7z",
  "free",
  "vip",
  "test",
  "hello",
  "welcome",
  "iloveyou",
  "a123456",
  "aa123456",
  "abc123456",
  "qwe123",
  "1q2w3e4r",
  "1qaz2wsx",
  "zxcvbnm",
  "asdfgh",
  "88888888",
  "66666666",
  "11111111",
  "00000000",
  "999999",
  "777777",
  "555555",
  "123321",
  "112233",
  "654321",
  "987654",
  "admin123",
  "root",
  "pass",
  "1234qwer",
  "qwer1234",
];

function extractFileNameCandidates(fileName: string): string[] {
  const base = fileName.replace(/\.(zip|rar|7z)$/i, "").trim();
  if (!base) return [];
  const out = new Set<string>();
  out.add(base);
  out.add(base.toLowerCase());
  const noSpaces = base.replace(/\s+/g, "");
  if (noSpaces) out.add(noSpaces);
  // Extract tokens separated by spaces, underscores, hyphens, brackets
  for (const part of base.split(/[\s_\-.()[\]【】（）]+/)) {
    const t = part.trim();
    if (t.length >= 2 && t.length <= 32) {
      out.add(t);
      out.add(t.toLowerCase());
    }
  }
  // Extract embedded digit sequences (e.g. "资源_20250520.zip" -> "20250520")
  for (const match of base.matchAll(/\d{3,10}/g)) {
    out.add(match[0]);
  }
  return [...out];
}

/**
 * Build the fast 3-second instant probe list:
 * 1. Archive filename stems & embedded numbers
 * 2. Top common netdisk unzip codes
 * 3. Built-in high-frequency passwords
 * 4. All 4-digit PINs (0000-9999)
 */
export function buildInstantProbeCandidates(fileName: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (v: string) => {
    if (!v || seen.has(v)) return;
    seen.add(v);
    out.push(v);
  };

  for (const nameCand of extractFileNameCandidates(fileName)) add(nameCand);
  for (const code of COMMON_UNZIP_CODES) add(code);
  for (const list of BUILTIN_WORDLISTS) {
    // Keep the 3-second instant probe focused on the highest-hit-rate top entries
    // before sweeping 4-digit PINs (full ~97k public lists run in Auto Pipeline Stage 1).
    const cap = list.entries.length > 1500 ? 1000 : list.entries.length;
    for (let i = 0; i < cap; i += 1) add(list.entries[i]);
  }
  for (let i = 0; i < 10_000; i += 1) {
    add(String(i).padStart(4, "0"));
  }
  return out;
}

/** Generate common birthday dates (1970-2026) in YYYYMMDD and YYMMDD formats. */
export function generateCommonBirthdays(): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // Most frequent birth years first (1985-2010), then 2011-2026, then 1970-1984
  const years: number[] = [];
  for (let y = 1985; y <= 2010; y += 1) years.push(y);
  for (let y = 2026; y >= 2011; y -= 1) years.push(y);
  for (let y = 1984; y >= 1970; y -= 1) years.push(y);

  for (const year of years) {
    const yyyy = String(year);
    const yy = yyyy.slice(2);
    for (let m = 1; m <= 12; m += 1) {
      const mm = String(m).padStart(2, "0");
      const maxDay = daysInMonth[m - 1];
      for (let d = 1; d <= maxDay; d += 1) {
        const dd = String(d).padStart(2, "0");
        const full = `${yyyy}${mm}${dd}`;
        if (!seen.has(full)) {
          seen.add(full);
          out.push(full);
        }
        const short = `${yy}${mm}${dd}`;
        if (!seen.has(short)) {
          seen.add(short);
          out.push(short);
        }
      }
    }
  }
  return out;
}

export interface AutoPipelineStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  etaHint: string;
  attack: AttackSpec;
  keyspace: bigint;
}

/**
 * Build the 4-stage automatic relay pipeline for Simple Mode ("完全不记得 / 智能一键尝试").
 * Runs from fastest & highest-probability to broader search, advancing automatically.
 */
export function buildAutoPipelineStages(fileName: string): AutoPipelineStage[] {
  const builtinBase: string[] = [];
  const seen = new Set<string>();
  const addBase = (v: string) => {
    if (!v || seen.has(v)) return;
    seen.add(v);
    builtinBase.push(v);
  };
  for (const nameCand of extractFileNameCandidates(fileName)) addBase(nameCand);
  for (const code of COMMON_UNZIP_CODES) addBase(code);
  for (const list of BUILTIN_WORDLISTS) {
    for (const entry of list.entries) addBase(entry);
  }

  const birthdays = generateCommonBirthdays();

  const stage1Attack: AttackSpec = {
    mode: "dictionary",
    candidates: builtinBase,
  };
  const stage2Attack: AttackSpec = {
    mode: "bruteforce",
    config: {
      digits: true,
      lower: false,
      upper: false,
      symbols: false,
      customChars: "",
      minLength: 1,
      maxLength: 6,
    },
  };
  const stage3Attack: AttackSpec = {
    mode: "dictionary",
    candidates: birthdays,
  };
  const stage4Attack: AttackSpec = {
    mode: "rules",
    baseWords: builtinBase.slice(0, 4000),
    config: {
      enabledRules: ["capitalize", "upper", "appendDigits", "appendYears", "appendSymbols"],
      includeOriginal: false,
    },
  };

  return [
    {
      id: "auto-stage-1-common",
      stageNumber: 1,
      title: "高频密码与常见网盘解压码",
      subtitle: "文件名变体 + 近 10 万条中英文公开高频密码库 + 常用解压码",
      etaHint: "几秒 ~ 几十秒",
      attack: stage1Attack,
      keyspace: estimateAttackKeyspace(stage1Attack),
    },
    {
      id: "auto-stage-2-digits6",
      stageNumber: 2,
      title: "1–6 位纯数字",
      subtitle: "覆盖所有 1 到 6 位数字密码（0–999999）",
      etaHint: "几秒 ~ 几十秒",
      attack: stage2Attack,
      keyspace: estimateAttackKeyspace(stage2Attack),
    },
    {
      id: "auto-stage-3-birthdays",
      stageNumber: 3,
      title: "常见生日与日期",
      subtitle: "1970–2026 年常见 8 位与 6 位生日组合",
      etaHint: "几秒 ~ 几十秒",
      attack: stage3Attack,
      keyspace: estimateAttackKeyspace(stage3Attack),
    },
    {
      id: "auto-stage-4-rules",
      stageNumber: 4,
      title: "常用词智能变形",
      subtitle: "首字母大写、末尾加常见数字/年份/符号",
      etaHint: "数十秒 ~ 数分钟",
      attack: stage4Attack,
      keyspace: estimateAttackKeyspace(stage4Attack),
    },
  ];
}

/* ==================== Visual Format Block Builder ==================== */

export type VisualBlockKind =
  | "literal"
  | "choices"
  | "digits"
  | "lower"
  | "upper"
  | "alnum"
  | "symbols";

export interface VisualFormatBlock {
  id: string;
  kind: VisualBlockKind;
  /** Used when kind === "literal" */
  value?: string;
  /** Used when kind === "choices" (comma/slash separated alternatives, empty item = optional) */
  choices?: string[];
  optional?: boolean;
  /** Used when kind is digits | lower | upper | alnum | symbols */
  count?: number;
}

export interface CompiledVisualBlocks {
  /** If pure mask-compatible, returns a Hashcat MaskAttackConfig for max GPU speed */
  maskConfig: MaskAttackConfig | null;
  /** Always returns a PatternAttackConfig for preview/estimation/flexible execution */
  patternConfig: PatternAttackConfig | null;
  keyspace: bigint;
  preview: string[];
  summary: string;
  error: string | null;
}

export const VISUAL_BLOCK_PRESETS: Array<{
  label: string;
  desc: string;
  blocks: VisualFormatBlock[];
}> = [
  {
    label: "6 位纯数字",
    desc: "如 123456",
    blocks: [{ id: "p-6d", kind: "digits", count: 6 }],
  },
  {
    label: "8 位生日",
    desc: "如 19980520",
    blocks: [
      { id: "p-b1", kind: "choices", choices: ["19", "20"] },
      { id: "p-b2", kind: "digits", count: 6 },
    ],
  },
  {
    label: "固定文字 + 4 位数字",
    desc: "如 abc1234",
    blocks: [
      { id: "p-lit", kind: "literal", value: "abc" },
      { id: "p-4d", kind: "digits", count: 4 },
    ],
  },
  {
    label: "前缀 + 多选后缀",
    desc: "如 abd12 或 abd@",
    blocks: [
      { id: "p-c1", kind: "literal", value: "abd" },
      { id: "p-c2", kind: "choices", choices: ["12", "@"], optional: true },
    ],
  },
];

export function compileVisualBlocks(blocks: readonly VisualFormatBlock[]): CompiledVisualBlocks {
  if (blocks.length === 0) {
    return {
      maskConfig: null,
      patternConfig: null,
      keyspace: 0n,
      preview: [],
      summary: "未添加积木",
      error: "请先点下方按钮添加至少 1 块格式积木。",
    };
  }

  let canUseMask = true;
  let maskStr = "";
  let usesAlnum = false;
  const segments: PatternSegment[] = [];
  const summaryParts: string[] = [];

  for (const block of blocks) {
    const count = Math.max(1, Math.min(12, Math.floor(block.count ?? 1)));
    switch (block.kind) {
      case "literal": {
        const text = block.value ?? "";
        if (!text) continue;
        maskStr += text.replace(/\?/g, "??");
        segments.push(text);
        summaryParts.push(`「${text}」`);
        break;
      }
      case "choices": {
        const cleaned = (block.choices ?? []).map((s) => s.trim()).filter((s, idx, arr) => arr.indexOf(s) === idx);
        if (cleaned.length === 0 && !block.optional) continue;
        canUseMask = false;
        segments.push({ choices: cleaned, optional: Boolean(block.optional) });
        const label = cleaned.join("/") + (block.optional ? "/可省略" : "");
        summaryParts.push(`(${label})`);
        break;
      }
      case "digits": {
        maskStr += "?d".repeat(count);
        segments.push({ mask: "?d".repeat(count) });
        summaryParts.push(`${count}位数字`);
        break;
      }
      case "lower": {
        maskStr += "?l".repeat(count);
        segments.push({ mask: "?l".repeat(count) });
        summaryParts.push(`${count}位小写`);
        break;
      }
      case "upper": {
        maskStr += "?u".repeat(count);
        segments.push({ mask: "?u".repeat(count) });
        summaryParts.push(`${count}位大写`);
        break;
      }
      case "alnum": {
        usesAlnum = true;
        maskStr += "?1".repeat(count);
        segments.push({ mask: "?1".repeat(count), custom1: "0123456789abcdefghijklmnopqrstuvwxyz" });
        summaryParts.push(`${count}位数字/字母`);
        break;
      }
      case "symbols": {
        maskStr += "?s".repeat(count);
        segments.push({ mask: "?s".repeat(count) });
        summaryParts.push(`${count}位符号`);
        break;
      }
    }
  }

  if (segments.length === 0) {
    return {
      maskConfig: null,
      patternConfig: null,
      keyspace: 0n,
      preview: [],
      summary: "空白格式",
      error: "请填写固定文字或添加有效占位积木。",
    };
  }

  const patternConfig: PatternAttackConfig = { segments };
  let keyspace = 0n;
  const preview: string[] = [];
  try {
    keyspace = estimatePatternKeyspace(patternConfig);
    for (const sample of iteratePatternCandidates(patternConfig)) {
      preview.push(sample);
      if (preview.length >= 10) break;
    }
  } catch (err) {
    return {
      maskConfig: null,
      patternConfig: null,
      keyspace: 0n,
      preview: [],
      summary: summaryParts.join(" + "),
      error: err instanceof Error ? err.message : String(err),
    };
  }

  const maskConfig: MaskAttackConfig | null =
    canUseMask && maskStr.length > 0 && maskStr.length <= 64
      ? {
          mask: maskStr,
          custom1: usesAlnum ? "0123456789abcdefghijklmnopqrstuvwxyz" : "",
          custom2: "",
          custom3: "",
          custom4: "",
        }
      : null;

  return {
    maskConfig,
    patternConfig,
    keyspace,
    preview,
    summary: summaryParts.join(" + "),
    error: null,
  };
}

/** Format raw H/s speed into friendly everyday Chinese ("每秒尝试 12.8 万次"). */
export function formatHumanSpeed(speed: number): string {
  if (!Number.isFinite(speed) || speed <= 0) return "计算中…";
  if (speed >= 1e8) return `每秒尝试 ${(speed / 1e8).toFixed(2)} 亿次`;
  if (speed >= 1e4) return `每秒尝试 ${(speed / 1e4).toFixed(1)} 万次`;
  return `每秒尝试 ${Math.round(speed).toLocaleString("zh-CN")} 次`;
}

/** True when estimated remaining duration exceeds 30 days (gentle dissuasion threshold). */
export const THIRTY_DAYS_SECONDS = 30 * 86_400;

export function isExcessiveEta(etaSeconds: number | null | undefined): boolean {
  return typeof etaSeconds === "number" && Number.isFinite(etaSeconds) && etaSeconds > THIRTY_DAYS_SECONDS;
}
