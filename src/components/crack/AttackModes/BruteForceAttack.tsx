import type { BruteForceConfig } from "../../../core/types.ts";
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
  { key: "digits", title: "数字 (10)", sample: "0123456789" },
  { key: "lower", title: "小写字母 (26)", sample: "a-z" },
  { key: "upper", title: "大写字母 (26)", sample: "A-Z" },
  { key: "symbols", title: "常用符号 (33)", sample: "!@#$%^&*..." },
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
    const clamped = Math.max(1, Math.min(8, val));
    onChange({
      ...config,
      minLength: clamped,
      maxLength: Math.max(clamped, config.maxLength),
    });
  }

  function setMaxLength(val: number) {
    const clamped = Math.max(1, Math.min(8, val));
    onChange({
      ...config,
      minLength: Math.min(config.minLength, clamped),
      maxLength: clamped,
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <span style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>
          勾选参与枚举的字符集（自动去重，当前共 {charsetSize} 个唯一字符）：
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

      <label className="field-label">
        <span>追加自定义字符（可选）</span>
        <input
          type="text"
          className="text-input mono"
          value={config.customChars}
          disabled={disabled}
          placeholder="如：_-."
          onChange={(e) => onChange({ ...config, customChars: e.target.value })}
        />
      </label>

      <div className="length-grid">
        <div className="range-box">
          <span style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>最小长度</span>
          <input
            type="range"
            min={1}
            max={8}
            value={config.minLength}
            disabled={disabled}
            aria-label="最小长度"
            onChange={(e) => setMinLength(Number(e.target.value))}
          />
          <strong className="mono">{config.minLength}</strong>
        </div>

        <div className="range-box">
          <span style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>最大长度</span>
          <input
            type="range"
            min={1}
            max={8}
            value={config.maxLength}
            disabled={disabled}
            aria-label="最大长度"
            onChange={(e) => setMaxLength(Number(e.target.value))}
          />
          <strong className="mono">{config.maxLength}</strong>
        </div>
      </div>

      {charsetSize === 0 && (
        <div className="notice warning-notice" role="status">
          <strong>请至少选择一个字符集或输入自定义字符</strong>
          <p>暴力枚举需要至少 1 个候选字符才能生成组合。</p>
        </div>
      )}

      {charsetSize > 0 && keyspace > 200_000n && (
        <div
          className={`notice ${keyspace > 5_000_000n ? "error-notice" : "warning-notice"}`}
          role="status"
        >
          <strong>
            当前长度区间（{config.minLength}–{config.maxLength} 位）共 {formatBigCount(keyspace)} 种组合
          </strong>
          <p>
            枚举采用流式生成不占用大量内存，但超过百万级组合在浏览器端耗时较长，建议缩小长度或配合「掩码攻击」/「CLI 导出」。
          </p>
        </div>
      )}

      {preview.length > 0 && (
        <div>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            起始枚举样例（前 {preview.length} 条）：
          </span>
          <div className="preview-strip">
            {preview.map((sample) => (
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
