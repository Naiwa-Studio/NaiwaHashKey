import { useState } from "react";
import type {
  ArchiveInspection,
  AttackMode,
  BruteForceConfig,
  MaskAttackConfig,
  RulesAttackConfig,
  ZipInspection,
} from "../../core/types.ts";
import { formatBytes } from "../format.ts";

interface HashInfoCardProps {
  fileName: string;
  inspection: ArchiveInspection | ZipInspection;
  attackMode?: AttackMode;
  maskPattern?: string;
  maskConfig?: MaskAttackConfig;
  bruteConfig?: BruteForceConfig;
  rulesConfig?: RulesAttackConfig;
}

const FORMAT_TAG: Record<"pkzip2" | "zip2" | "rar5" | "7z", string> = {
  pkzip2: "$pkzip2$",
  zip2: "$zip2$",
  rar5: "$rar5$",
  "7z": "$7z$",
};

const JOHN_FORMAT: Record<"pkzip2" | "zip2" | "rar5" | "7z", string> = {
  pkzip2: "PKZIP",
  zip2: "ZIP",
  rar5: "RAR5",
  "7z": "7z",
};

function sanitizeBaseName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/^_+|_+$/g, "") || "archive";
}

function shellSingleQuote(value: string): string {
  return `'${value.replace(/'/g, "'\\''")}'`;
}

const HASHCAT_DIGITS = "0123456789";
const HASHCAT_LOWER = "abcdefghijklmnopqrstuvwxyz";
const HASHCAT_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const HASHCAT_SYMBOLS = " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";

function escapeHashcatCharset(raw: string): string {
  return Array.from(new Set(Array.from(raw)))
    .map((ch) => (ch === "?" ? "??" : ch))
    .join("");
}

function buildBruteMask(config?: BruteForceConfig): { customFlag: string; mask: string; min: number; max: number } {
  const min = Math.max(1, Math.min(16, config?.minLength ?? 1));
  const max = Math.max(min, Math.min(16, config?.maxLength ?? 6));
  const standardOnly = !config?.customChars;
  const standardFlags = [
    config?.digits ? "?d" : "",
    config?.lower ? "?l" : "",
    config?.upper ? "?u" : "",
    config?.symbols ? "?s" : "",
  ].filter(Boolean);

  if (standardOnly && standardFlags.length === 1) {
    return { customFlag: "", mask: standardFlags[0].repeat(max), min, max };
  }

  let expanded = "";
  if (config?.digits) expanded += HASHCAT_DIGITS;
  if (config?.lower) expanded += HASHCAT_LOWER;
  if (config?.upper) expanded += HASHCAT_UPPER;
  if (config?.symbols) expanded += HASHCAT_SYMBOLS;
  if (config?.customChars) expanded += config.customChars;

  if (!expanded) {
    return { customFlag: "", mask: "?a".repeat(max), min, max };
  }

  return {
    customFlag: `-1 ${shellSingleQuote(escapeHashcatCharset(expanded))} `,
    mask: "?1".repeat(max),
    min,
    max,
  };
}

export function buildHashcatCommand(
  mode: number,
  hashFileName: string,
  attackMode: AttackMode,
  maskPattern?: string,
  maskConfig?: MaskAttackConfig,
  bruteConfig?: BruteForceConfig,
  rulesConfig?: RulesAttackConfig,
): string {
  if (attackMode === "mask") {
    const pattern = (maskConfig?.mask ?? maskPattern ?? "").trim();
    if (pattern) {
      const c1 = maskConfig?.custom1 ? `-1 ${shellSingleQuote(escapeHashcatCharset(maskConfig.custom1))} ` : "";
      const c2 = maskConfig?.custom2 ? `-2 ${shellSingleQuote(escapeHashcatCharset(maskConfig.custom2))} ` : "";
      const c3 = maskConfig?.custom3 ? `-3 ${shellSingleQuote(escapeHashcatCharset(maskConfig.custom3))} ` : "";
      const c4 = maskConfig?.custom4 ? `-4 ${shellSingleQuote(escapeHashcatCharset(maskConfig.custom4))} ` : "";
      return `hashcat -m ${mode} -a 3 ${c1}${c2}${c3}${c4}${hashFileName} ${shellSingleQuote(pattern)}`;
    }
  }
  if (attackMode === "bruteforce") {
    const { customFlag, mask, min, max } = buildBruteMask(bruteConfig);
    return `hashcat -m ${mode} -a 3 --increment --increment-min=${min} --increment-max=${max} ${customFlag}${hashFileName} ${mask}`;
  }
  if (attackMode === "rules" && (rulesConfig?.enabledRules.length ?? 0) > 0) {
    const selectedSummary = rulesConfig!.enabledRules.join(",");
    return `hashcat -m ${mode} -a 0 -r naiwahashkey.rule ${hashFileName} wordlist.txt  # 已选规则: ${selectedSummary}`;
  }
  return `hashcat -m ${mode} -a 0 ${hashFileName} wordlist.txt`;
}

function buildJohnCommand(
  format: "pkzip2" | "zip2" | "rar5" | "7z",
  hashFileName: string,
  attackMode: AttackMode,
  maskPattern?: string,
  maskConfig?: MaskAttackConfig,
  bruteConfig?: BruteForceConfig,
): string {
  const fmt = JOHN_FORMAT[format];
  if (attackMode === "mask") {
    const pattern = (maskConfig?.mask ?? maskPattern ?? "").trim();
    if (pattern) {
      return `john --format=${fmt} --mask=${shellSingleQuote(pattern)} ${hashFileName}`;
    }
  }
  if (attackMode === "bruteforce") {
    const min = Math.max(1, Math.min(16, bruteConfig?.minLength ?? 1));
    const max = Math.max(min, Math.min(16, bruteConfig?.maxLength ?? 6));
    return `john --format=${fmt} --incremental --min-length=${min} --max-length=${max} ${hashFileName}`;
  }
  if (attackMode === "rules") {
    return `john --format=${fmt} --wordlist=wordlist.txt --rules ${hashFileName}`;
  }
  return `john --format=${fmt} --wordlist=wordlist.txt ${hashFileName}`;
}

export function HashInfoCard({
  fileName,
  inspection,
  attackMode = "dictionary",
  maskPattern,
  maskConfig,
  bruteConfig,
  rulesConfig,
}: HashInfoCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showCli, setShowCli] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState<"hash" | "hashcat" | "john" | null>(null);

  const hashFileName = `${sanitizeBaseName(fileName)}.hash`;
  const hashcatCmd = inspection.hash
    ? buildHashcatCommand(
        inspection.hash.hashcatMode,
        hashFileName,
        attackMode,
        maskPattern,
        maskConfig,
        bruteConfig,
        rulesConfig,
      )
    : "";
  const johnCmd = inspection.hash
    ? buildJohnCommand(
        inspection.hash.format,
        hashFileName,
        attackMode,
        maskPattern,
        maskConfig,
        bruteConfig,
      )
    : "";

  async function copyText(text: string, target: "hash" | "hashcat" | "john") {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(
        () => setCopiedTarget((prev) => (prev === target ? null : prev)),
        1800,
      );
    } catch {
      setCopiedTarget(null);
    }
  }

  function downloadHashFile() {
    if (!inspection.hash?.hashString) return;
    const blob = new Blob([`${inspection.hash.hashString}\n`], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = hashFileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const badgeTone =
    inspection.primaryEncryption === "none"
      ? "tone-success"
      : inspection.crackable
        ? "tone-brand"
        : "tone-danger";

  const hasBlockingNotice =
    !inspection.hash ||
    !inspection.crackable ||
    !inspection.hash.hashString;

  return (
    <section className="info-card compact-info-card" aria-labelledby="hash-info-title" aria-live="polite">
      {hasBlockingNotice && !inspection.hash && (
        <div
          className={`notice ${inspection.primaryEncryption === "none" ? "warning-notice" : "error-notice"}`}
          role="alert"
        >
          <strong>
            {inspection.primaryEncryption === "none"
              ? `「${fileName}」未检测到加密条目`
              : "无法提取可找回的加密信息"}
          </strong>
          <p>
            {inspection.unrecoverableReason ??
              "该压缩包不包含支持的加密格式（ZIP、RAR5 或 7z），无法继续找回密码。"}
          </p>
        </div>
      )}

      {inspection.hash && !inspection.hash.hashString && (
        <div className="notice warning-notice" role="status" style={{ marginBottom: 10 }}>
          <strong>哈希超出 hashcat 单行导出上限</strong>
          <p>
            {inspection.hash.hashcatExportNotice ??
              "目标加密条目体积超过 hashcat 该模式支持的内联长度限制，暂不导出哈希字符串；你仍可直接在本机浏览器中尝试本地找回。"}
          </p>
        </div>
      )}

      {inspection.hash && !inspection.crackable && inspection.unrecoverableReason && (
        <div className="notice error-notice" role="alert" style={{ marginBottom: 10 }}>
          <strong>暂不支持在浏览器内直接碰撞</strong>
          <p>{inspection.unrecoverableReason}</p>
        </div>
      )}

      {inspection.hash && (
        <details className="tech-details">
          <summary>
            <div className="tech-summary-left">
              <span id="hash-info-title" className="tech-summary-title">
                查看哈希与命令行导出
              </span>
              <span className={`status-pill ${badgeTone}`}>
                {inspection.primaryEncryptionLabel}
              </span>
              <span className="tech-summary-meta">
                共 {inspection.entries} 个文件（{inspection.encryptedEntries} 个加密）
              </span>
            </div>
            <span className="tech-summary-hint mono">
              {FORMAT_TAG[inspection.hash.format]} · Mode {inspection.hash.hashcatMode}
            </span>
          </summary>

          <div className="tech-details-body">
            <dl className="stats-grid">
              <div>
                <dt>条目总数</dt>
                <dd>{inspection.entries + inspection.directories}</dd>
              </div>
              <div>
                <dt>文件数</dt>
                <dd>{inspection.entries}</dd>
              </div>
              <div>
                <dt>目录数</dt>
                <dd>{inspection.directories}</dd>
              </div>
              <div>
                <dt>加密条目</dt>
                <dd>{inspection.encryptedEntries}</dd>
              </div>
            </dl>

            <div className="hash-box-wrap">
              <div className="hash-box-header">
                <div className="hash-meta">
                  <span className="pill tone-brand mono">
                    {FORMAT_TAG[inspection.hash.format]} · Mode {inspection.hash.hashcatMode}
                  </span>
                  <span title={inspection.hash.targetEntryName}>
                    目标条目：{inspection.hash.targetEntryName}（{formatBytes(inspection.hash.targetEntrySize)}）
                  </span>
                </div>
                {inspection.hash.hashString && (
                  <div className="hash-actions">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setExpanded((prev) => !prev)}
                    >
                      {expanded ? "收起" : "展开"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setShowCli((prev) => !prev)}
                    >
                      {showCli ? "隐藏命令" : "CLI 导出"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={downloadHashFile}
                    >
                      下载 .hash
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => void copyText(inspection.hash!.hashString!, "hash")}
                    >
                      {copiedTarget === "hash" ? "已复制" : "复制哈希"}
                    </button>
                  </div>
                )}
              </div>
              {inspection.hash.hashString && (
                <>
                  <pre
                    className={`hash-code${expanded ? " expanded" : ""}`}
                    title={expanded ? undefined : inspection.hash.hashString}
                  >
                    {inspection.hash.hashString}
                  </pre>
                  {showCli && (
                    <div className="cli-export-box">
                      <span style={{ fontSize: 11.5, color: "var(--muted)" }}>
                        示例命令（请先点击「下载 .hash」，并将示例中的 <code>wordlist.txt</code> / 规则文件替换为本机路径）：
                      </span>
                      <div className="cli-export-row">
                        <code className="cli-export-code">{hashcatCmd}</code>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => void copyText(hashcatCmd, "hashcat")}
                        >
                          {copiedTarget === "hashcat" ? "已复制" : "复制 hashcat"}
                        </button>
                      </div>
                      <div className="cli-export-row">
                        <code className="cli-export-code">{johnCmd}</code>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => void copyText(johnCmd, "john")}
                        >
                          {copiedTarget === "john" ? "已复制" : "复制 john"}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </details>
      )}
    </section>
  );
}
