import type { RulePresetId, RulesAttackConfig } from "../../../core/types.ts";
import { formatBigCount, formatNumber } from "../../format.ts";

interface RulesAttackProps {
  config: RulesAttackConfig;
  baseWordCount: number;
  estimatedTotal: bigint;
  previewRows: Array<{ base: string; samples: string[] }>;
  disabled?: boolean;
  onChange: (next: RulesAttackConfig) => void;
  onJumpToDictionary: () => void;
}

const RULE_PRESETS: Array<{
  id: RulePresetId;
  title: string;
  desc: string;
}> = [
  { id: "capitalize", title: "首字母大写 (c)", desc: "naiwa → Naiwa" },
  { id: "upper", title: "全大写 (u)", desc: "naiwa → NAIWA" },
  { id: "lower", title: "全小写 (l)", desc: "Naiwa → naiwa" },
  { id: "reverse", title: "字符串反转 (r)", desc: "naiwa → awian" },
  { id: "duplicate", title: "双倍重复 (d)", desc: "naiwa → naiwanaiwa" },
  { id: "appendDigits", title: "常见数字后缀", desc: "追加 1 / 123 / 1234 / 666 / 888" },
  { id: "appendYears", title: "常见年份后缀", desc: "追加 2020–2026 / 99 / 00" },
  { id: "appendSymbols", title: "常见符号后缀", desc: "追加 ! / @ / # / ? / 123!" },
  { id: "leet", title: "Leet 变换 (s)", desc: "a→4, e→3, i→1, o→0, s→5" },
];

export function RulesAttack({
  config,
  baseWordCount,
  estimatedTotal,
  previewRows,
  disabled,
  onChange,
  onJumpToDictionary,
}: RulesAttackProps) {
  function toggleRule(id: RulePresetId) {
    const exists = config.enabledRules.includes(id);
    const next = exists
      ? config.enabledRules.filter((item) => item !== id)
      : [...config.enabledRules, id];
    onChange({ ...config, enabledRules: next });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="field-row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        <div>
          <strong style={{ fontSize: 13.5 }}>
            基础词表来源：{formatNumber(baseWordCount)} 条去重基础词
          </strong>
          <p style={{ margin: "2px 0 0", fontSize: 12.5 }}>
            规则将实时流式作用在「字典攻击」已勾选的词表上，不额外占内存。
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          disabled={disabled}
          onClick={onJumpToDictionary}
        >
          调整基础词表
        </button>
      </div>

      {baseWordCount === 0 && (
        <div className="notice warning-notice" role="status">
          <strong>尚未选择基础词表</strong>
          <p>请先点击「调整基础词表」勾选内置词表、导入 .txt 或粘贴基础词，再应用变换规则。</p>
        </div>
      )}

      <label className="check-item" style={{ padding: "8px 12px" }}>
        <span className="check-item-main">
          <input
            type="checkbox"
            checked={config.includeOriginal}
            disabled={disabled}
            onChange={(e) => onChange({ ...config, includeOriginal: e.target.checked })}
          />
          <span className="check-item-text">
            <strong>同时保留原始词条</strong>
            <span>每条基础词会先测试原词本身，再依次应用勾选的变形规则</span>
          </span>
        </span>
        <span className="pill tone-brand mono">约 {formatBigCount(estimatedTotal)} 条</span>
      </label>

      <div className="rules-grid" style={{ marginTop: 0 }}>
        {RULE_PRESETS.map((rule) => {
          const checked = config.enabledRules.includes(rule.id);
          return (
            <label key={rule.id} className={`rule-card${checked ? " selected" : ""}`}>
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => toggleRule(rule.id)}
              />
              <span>
                <strong>{rule.title}</strong>
                <span>{rule.desc}</span>
              </span>
            </label>
          );
        })}
      </div>

      {previewRows.length > 0 && (
        <div>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>规则变形实时预览：</span>
          <div className="rule-preview-list">
            {previewRows.map((row) => (
              <div key={row.base} className="rule-preview-row">
                <strong className="mono">{row.base}</strong>
                <span style={{ color: "var(--muted)" }}>→</span>
                {row.samples.map((sample) => (
                  <span key={sample} className="preview-chip">
                    {sample}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
