import type { BruteForceConfig } from "../../../core/types.ts";
import { MAX_BRUTE_LENGTH } from "../../../core/crack/generators.ts";
import { formatBigCount } from "../../format.ts";

interface BruteForceAttackProps {
  config: BruteForceConfig;
  charsetSize: number;
  keyspace: bigint;
  preview: string[];
  disabled?: boolean;
  onChange: (next: BruteForceConfig) => void;
}

const CHARSET_ITEMS: Array<{
  key: "digits" | "lower" | "upper" | "symbols";
  title: string;
  sample: string;
}> = [
  { key: "digits", title: "纯数字", sample: "0–9" },
  { key: "lower", title: "小写字母", sample: "a–z" },
  { key: "upper", title: "大写字母", sample: "A–Z" },
  { key: "symbols", title: "常见符号", sample: "!@#$%..." },
];

const QUICK_PRESETS: Array<{ label: string; patch: Partial<BruteForceConfig> }> = [
  { label: "4 位数字", patch: { digits: true, lower: false, upper: false, symbols: false, customChars: "", minLength: 4, maxLength: 4 } },
  { label: "6 位数字", patch: { digits: true, lower: false, upper: false, symbols: false, customChars: "", minLength: 6, maxLength: 6 } },
  { label: "1–6 位数字+小写", patch: { digits: true, lower: true, upper: false, symbols: false, customChars: "", minLength: 1, maxLength: 6 } },
  { label: "6–8 位数字+小写", patch: { digits: true, lower: true, upper: false, symbols: false, customChars: "", minLength: 6, maxLength: 8 } },
  { label: "8–12 位纯数字", patch: { digits: true, lower: false, upper: false, symbols: false, customChars: "", minLength: 8, maxLength: 12 } },
];

export function BruteForceAttack({
  config,
  charsetSize,
  keyspace,
  preview,
  disabled,
  onChange,
}: BruteForceAttackProps) {
  function setMinLength(val: number) {
    if (!Number.isFinite(val)) return;
    const clamped = Math.max(1, Math.min(MAX_BRUTE_LENGTH, Math.floor(val)));
    onChange({
      ...config,
      minLength: clamped,
      maxLength: Math.max(clamped, config.maxLength),
    });
  }

  function setMaxLength(val: number) {
    if (!Number.isFinite(val)) return;
    const clamped = Math.max(1, Math.min(MAX_BRUTE_LENGTH, Math.floor(val)));
    onChange({
      ...config,
      minLength: Math.min(config.minLength, clamped),
      maxLength: clamped,
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <p className="mode-lead">
        完全不记得密码时使用：选好可能包含的字符和长度范围，软件会从短到长逐个尝试（支持中断后接着上次进度跑）。
      </p>

      <div>
        <span className="sub-label">常用快捷选择：</span>
        <div className="token-row">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="token-chip"
              disabled={disabled}
              onClick={() => onChange({ ...config, ...preset.patch })}
            >
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="sub-label">
          密码里可能包含哪些字符？（当前共 {charsetSize} 个字符）
        </span>
        <div className="rules-grid" style={{ marginTop: 0 }}>
          {CHARSET_ITEMS.map((item) => {
            const checked = config[item.key];
            return (
              <label key={item.key} className={`rule-card${checked ? " selected" : ""}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={(e) => onChange({ ...config, [item.key]: e.target.checked })}
                />
                <span>
                  <strong>{item.title}</strong>
                  <span>{item.sample}</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="length-grid">
        <div className="range-box">
          <span style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>最短位数</span>
          <input
            type="range"
            min={1}
            max={MAX_BRUTE_LENGTH}
            value={config.minLength}
            disabled={disabled}
            aria-label="最小长度"
            onChange={(e) => setMinLength(Number(e.target.value))}
          />
          <input
            type="number"
            min={1}
            max={MAX_BRUTE_LENGTH}
            value={config.minLength}
            disabled={disabled}
            aria-label="最小长度数值"
            className="length-num-input mono"
            onChange={(e) => setMinLength(Number(e.target.value))}
          />
        </div>

        <div className="range-box">
          <span style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>最长位数</span>
          <input
            type="range"
            min={1}
            max={MAX_BRUTE_LENGTH}
            value={config.maxLength}
            disabled={disabled}
            aria-label="最大长度"
            onChange={(e) => setMaxLength(Number(e.target.value))}
          />
          <input
            type="number"
            min={1}
            max={MAX_BRUTE_LENGTH}
            value={config.maxLength}
            disabled={disabled}
            aria-label="最大长度数值"
            className="length-num-input mono"
            onChange={(e) => setMaxLength(Number(e.target.value))}
          />
        </div>
      </div>

      <details className="inline-collapse" open={config.customChars.length > 0}>
        <summary>追加自定义字符（可选）</summary>
        <div style={{ paddingTop: 8 }}>
          <input
            type="text"
            className="text-input mono"
            value={config.customChars}
            disabled={disabled}
            placeholder="例如只包含特定符号：_-."
            onChange={(e) => onChange({ ...config, customChars: e.target.value })}
          />
        </div>
      </details>

      {charsetSize === 0 && (
        <div className="notice warning-notice" role="status">
          <strong>请至少勾选一种字符类型</strong>
          <p>例如勾选「纯数字」或「小写字母」后即可开始尝试。</p>
        </div>
      )}

      {charsetSize > 0 && keyspace > 1_000_000n && (
        <div
          className={`notice ${keyspace > 100_000_000n ? "warning-notice" : ""}`}
          role="status"
        >
          <strong>
            {config.minLength === config.maxLength ? `${config.minLength} 位` : `${config.minLength}–${config.maxLength} 位`}共约 {formatBigCount(keyspace)} 种组合
          </strong>
          <p>
            组合数较大时建议使用显卡（本机或远程 GPU）加速；如果你记得哪怕一点片段，切到「智能联想」通常快几百倍。
          </p>
        </div>
      )}

      {preview.length > 0 && (
        <div>
          <span className="sub-label">起始尝试样例：</span>
          <div className="preview-strip">
            {preview.slice(0, 10).map((sample) => (
              <span key={sample} className="preview-chip">
                {sample}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
