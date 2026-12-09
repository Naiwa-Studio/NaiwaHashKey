import type { MaskAttackConfig } from "../../../core/types.ts";
import { formatBigCount } from "../../format.ts";

interface MaskAttackProps {
  config: MaskAttackConfig;
  keyspace: bigint;
  validationError: string | null;
  preview: string[];
  disabled?: boolean;
  onChange: (next: MaskAttackConfig) => void;
}

const TOKENS = [
  { token: "?d", label: "数字 0-9 (10)" },
  { token: "?l", label: "小写 a-z (26)" },
  { token: "?u", label: "大写 A-Z (26)" },
  { token: "?s", label: "符号 (33)" },
  { token: "?a", label: "全 ASCII (95)" },
  { token: "?1", label: "自定义 ?1" },
  { token: "?2", label: "自定义 ?2" },
  { token: "?3", label: "自定义 ?3" },
  { token: "?4", label: "自定义 ?4" },
];

const PRESETS = [
  { label: "4 位 PIN", mask: "?d?d?d?d" },
  { label: "6 位纯数字", mask: "?d?d?d?d?d?d" },
  { label: "202x + 2 位数字", mask: "202?d?d?d" },
  { label: "首字母大写 + 4 数字", mask: "?u?l?l?d?d?d?d" },
];

const BROWSER_WARN_KEYSPACE = 200_000n;
const BROWSER_HEAVY_KEYSPACE = 5_000_000n;

export function MaskAttack({
  config,
  keyspace,
  validationError,
  preview,
  disabled,
  onChange,
}: MaskAttackProps) {
  function appendToken(token: string) {
    if (disabled) return;
    onChange({ ...config, mask: `${config.mask}${token}` });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="field-label">
        <span>掩码模板（兼容 Hashcat 语法，字面量直接输入，`??` 表示字面问号）</span>
        <div className="field-row">
          <input
            type="text"
            className="text-input mask-input"
            value={config.mask}
            disabled={disabled}
            placeholder="例如：?d?d?d?d 或 naiwa?d?d?d"
            aria-label="掩码模板"
            onChange={(e) => onChange({ ...config, mask: e.target.value })}
          />
          {config.mask && (
            <button
              type="button"
              className="btn btn-sm"
              disabled={disabled}
              onClick={() => onChange({ ...config, mask: "" })}
            >
              清空
            </button>
          )}
        </div>
      </div>

      <div>
        <span style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>
          点击快速插入占位符：
        </span>
        <div className="token-row">
          {TOKENS.map((item) => (
            <button
              key={item.token}
              type="button"
              className="token-chip"
              disabled={disabled}
              onClick={() => appendToken(item.token)}
            >
              <code>{item.token}</code>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>
          常用快捷模板：
        </span>
        <div className="token-row">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="token-chip"
              disabled={disabled}
              onClick={() => onChange({ ...config, mask: preset.mask })}
            >
              <span>{preset.label}</span>
              <code>{preset.mask}</code>
            </button>
          ))}
        </div>
      </div>

      <div className="custom-charset-grid">
        <label className="field-label">
          <span>自定义字符集 ?1（可选）</span>
          <input
            type="text"
            className="text-input mono"
            value={config.custom1}
            disabled={disabled}
            placeholder="如：0123456789abcdef"
            onChange={(e) => onChange({ ...config, custom1: e.target.value })}
          />
        </label>
        <label className="field-label">
          <span>自定义字符集 ?2（可选）</span>
          <input
            type="text"
            className="text-input mono"
            value={config.custom2}
            disabled={disabled}
            placeholder="如：!@#$%^&*"
            onChange={(e) => onChange({ ...config, custom2: e.target.value })}
          />
        </label>
        <label className="field-label">
          <span>自定义字符集 ?3（可选）</span>
          <input
            type="text"
            className="text-input mono"
            value={config.custom3}
            disabled={disabled}
            placeholder="如：абвгд"
            onChange={(e) => onChange({ ...config, custom3: e.target.value })}
          />
        </label>
        <label className="field-label">
          <span>自定义字符集 ?4（可选）</span>
          <input
            type="text"
            className="text-input mono"
            value={config.custom4}
            disabled={disabled}
            placeholder="如：_-."
            onChange={(e) => onChange({ ...config, custom4: e.target.value })}
          />
        </label>
      </div>

      {validationError && (
        <div className="notice error-notice" role="alert">
          <strong>掩码语法提示</strong>
          <p>{validationError}</p>
        </div>
      )}

      {!validationError && keyspace > BROWSER_WARN_KEYSPACE && (
        <div
          className={`notice ${keyspace > BROWSER_HEAVY_KEYSPACE ? "error-notice" : "warning-notice"}`}
          role="status"
        >
          <strong>
            {keyspace > BROWSER_HEAVY_KEYSPACE
              ? `掩码空间极大（约 ${formatBigCount(keyspace)} 条），浏览器 CPU 难以跑完`
              : `掩码空间共 ${formatBigCount(keyspace)} 条，在浏览器中耗时可能较长`}
          </strong>
          <p>
            掩码采用零内存流式枚举不会卡死浏览器，但 KDF 较慢的 AES / RAR5 / 7z 建议缩小掩码范围或使用上方「CLI 导出」交由本机 GPU Hashcat 运行。
          </p>
        </div>
      )}

      {!validationError && preview.length > 0 && (
        <div>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            流式候选样例预览（前 {preview.length} 条）：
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
