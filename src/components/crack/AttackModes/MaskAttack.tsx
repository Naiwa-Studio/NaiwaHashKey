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
  { token: "?d", label: "+1位数字" },
  { token: "?l", label: "+1位小写" },
  { token: "?u", label: "+1位大写" },
  { token: "?s", label: "+1位符号" },
  { token: "?a", label: "+任意字符" },
];

const PRESETS = [
  { label: "4 位纯数字", mask: "?d?d?d?d" },
  { label: "6 位纯数字", mask: "?d?d?d?d?d?d" },
  { label: "8 位生日 (19xx/20xx)", mask: "19?d?d?d?d?d?d" },
  { label: "首字母大写 + 4 数字", mask: "?u?l?l?d?d?d?d" },
];

const WARN_KEYSPACE = 1_000_000n;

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

  const hasCustomCharsets = Boolean(config.custom1 || config.custom2 || config.custom3 || config.custom4);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <p className="mode-lead">
        适合明确记得密码结构的情况：固定文字直接打出来，不记得的位点下方按钮拼上去即可（例如 <code>abc?d?d?d?d</code> 代表 abc + 4 位数字）。
      </p>

      <div>
        <span className="sub-label">常用格式一键填入：</span>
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

      <div className="field-label">
        <span>密码格式模板</span>
        <div className="field-row">
          <input
            type="text"
            className="text-input mask-input"
            value={config.mask}
            disabled={disabled}
            placeholder="例如：abc?d?d?d?d 或 ?d?d?d?d?d?d"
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
        <span className="sub-label">点按钮往末尾追加未知位：</span>
        <div className="token-row">
          {TOKENS.map((item) => (
            <button
              key={item.token}
              type="button"
              className="token-chip"
              disabled={disabled}
              onClick={() => appendToken(item.token)}
            >
              <span>{item.label}</span>
              <code>{item.token}</code>
            </button>
          ))}
        </div>
      </div>

      <details className="inline-collapse" open={hasCustomCharsets}>
        <summary>高级：自定义字符集（?1–?4）</summary>
        <div className="custom-charset-grid" style={{ paddingTop: 10 }}>
          <label className="field-label">
            <span>?1 字符集</span>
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
            <span>?2 字符集</span>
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
            <span>?3 字符集</span>
            <input
              type="text"
              className="text-input mono"
              value={config.custom3}
              disabled={disabled}
              placeholder="可选"
              onChange={(e) => onChange({ ...config, custom3: e.target.value })}
            />
          </label>
          <label className="field-label">
            <span>?4 字符集</span>
            <input
              type="text"
              className="text-input mono"
              value={config.custom4}
              disabled={disabled}
              placeholder="可选"
              onChange={(e) => onChange({ ...config, custom4: e.target.value })}
            />
          </label>
        </div>
      </details>

      {validationError && (
        <div className="notice error-notice" role="alert">
          <strong>格式提示</strong>
          <p>{validationError}</p>
        </div>
      )}

      {!validationError && keyspace > WARN_KEYSPACE && (
        <div className="notice warning-notice" role="status">
          <strong>共约 {formatBigCount(keyspace)} 种组合</strong>
          <p>数量较大，建议使用本机或远程 GPU 加速运行（支持中途停止并断点续跑）。</p>
        </div>
      )}

      {!validationError && preview.length > 0 && (
        <div>
          <span className="sub-label">生成样例预览：</span>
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
