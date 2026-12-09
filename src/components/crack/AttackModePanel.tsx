import { useRef } from "react";
import type { ComponentType, KeyboardEvent, ReactNode } from "react";
import type {
  AttackMode,
  BruteForceConfig,
  MaskAttackConfig,
  RulesAttackConfig,
} from "../../core/types.ts";
import { formatBigCount } from "../format.ts";
import { IconBook, IconGrid, IconWand, IconZap } from "../icons/Icons.tsx";
import { MaskAttack } from "./AttackModes/MaskAttack.tsx";
import { BruteForceAttack } from "./AttackModes/BruteForceAttack.tsx";
import { RulesAttack } from "./AttackModes/RulesAttack.tsx";

interface AttackModePanelProps {
  mode: AttackMode;
  onModeChange: (mode: AttackMode) => void;
  disabled?: boolean;
  /** Dictionary tab content (WordlistSourceTabs body) */
  dictionaryPanel: ReactNode;
  dictionaryCount: number;
  maskConfig: MaskAttackConfig;
  maskKeyspace: bigint;
  maskError: string | null;
  maskPreview: string[];
  onMaskConfigChange: (config: MaskAttackConfig) => void;
  bruteConfig: BruteForceConfig;
  bruteCharsetSize: number;
  bruteKeyspace: bigint;
  brutePreview: string[];
  onBruteConfigChange: (config: BruteForceConfig) => void;
  rulesConfig: RulesAttackConfig;
  rulesEstimatedTotal: bigint;
  rulesPreviewRows: Array<{ base: string; samples: string[] }>;
  onRulesConfigChange: (config: RulesAttackConfig) => void;
  activeKeyspaceLabel: string;
}

const MODE_TABS: Array<{
  key: AttackMode;
  Icon: ComponentType<{ size?: number }>;
  title: string;
  desc: string;
}> = [
  { key: "dictionary", Icon: IconBook, title: "字典攻击", desc: "词表与线索" },
  { key: "mask", Icon: IconGrid, title: "掩码攻击", desc: "?d/?l/?u/?s 模板" },
  { key: "bruteforce", Icon: IconZap, title: "暴力枚举", desc: "字符集 + 长度" },
  { key: "rules", Icon: IconWand, title: "规则攻击", desc: "词表变形组合" },
];

export function AttackModePanel({
  mode,
  onModeChange,
  disabled,
  dictionaryPanel,
  dictionaryCount,
  maskConfig,
  maskKeyspace,
  maskError,
  maskPreview,
  onMaskConfigChange,
  bruteConfig,
  bruteCharsetSize,
  bruteKeyspace,
  brutePreview,
  onBruteConfigChange,
  rulesConfig,
  rulesEstimatedTotal,
  rulesPreviewRows,
  onRulesConfigChange,
  activeKeyspaceLabel,
}: AttackModePanelProps) {
  const tabRefs = useRef<Partial<Record<AttackMode, HTMLButtonElement | null>>>({});

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    if (disabled) return;
    let nextIndex = -1;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % MODE_TABS.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + MODE_TABS.length) % MODE_TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = MODE_TABS.length - 1;
    if (nextIndex >= 0) {
      event.preventDefault();
      const nextKey = MODE_TABS[nextIndex].key;
      onModeChange(nextKey);
      tabRefs.current[nextKey]?.focus();
    }
  }

  return (
    <section className="card" aria-labelledby="attack-mode-title">
      <div className="section-header">
        <div className="section-step">
          <span className="step-dot">3</span>
          <h3 id="attack-mode-title" style={{ marginBottom: 0 }}>
            攻击模式与候选配置
          </h3>
        </div>
        <span className="pill tone-brand mono">候选空间：{activeKeyspaceLabel}</span>
      </div>

      <div className="mode-switcher" role="tablist" aria-label="攻击模式切换">
        {MODE_TABS.map((item, idx) => (
          <button
            key={item.key}
            ref={(el) => {
              tabRefs.current[item.key] = el;
            }}
            id={`attack-tab-${item.key}`}
            type="button"
            role="tab"
            aria-selected={mode === item.key}
            aria-controls={`attack-panel-${item.key}`}
            tabIndex={mode === item.key ? 0 : -1}
            className={`mode-tab${mode === item.key ? " active" : ""}`}
            disabled={disabled}
            onClick={() => onModeChange(item.key)}
            onKeyDown={(e) => handleTabKeyDown(e, idx)}
          >
            <span className="mode-tab-title">
              <span className="mode-tab-icon" aria-hidden="true">
                <item.Icon size={15} />
              </span>
              <span>{item.title}</span>
            </span>
            <span className="mode-tab-desc">{item.desc}</span>
          </button>
        ))}
      </div>

      <div
        id="attack-panel-dictionary"
        role="tabpanel"
        aria-labelledby="attack-tab-dictionary"
        hidden={mode !== "dictionary"}
      >
        {dictionaryPanel}
      </div>

      <div
        id="attack-panel-mask"
        role="tabpanel"
        aria-labelledby="attack-tab-mask"
        className="tab-panel"
        hidden={mode !== "mask"}
      >
        <MaskAttack
          config={maskConfig}
          keyspace={maskKeyspace}
          validationError={maskError}
          preview={maskPreview}
          disabled={disabled}
          onChange={onMaskConfigChange}
        />
        <div className="source-footer">
          <div className="candidate-total">
            掩码候选空间共 <strong>{formatBigCount(maskKeyspace)}</strong> 条（流式零内存枚举）
          </div>
        </div>
      </div>

      <div
        id="attack-panel-bruteforce"
        role="tabpanel"
        aria-labelledby="attack-tab-bruteforce"
        className="tab-panel"
        hidden={mode !== "bruteforce"}
      >
        <BruteForceAttack
          config={bruteConfig}
          charsetSize={bruteCharsetSize}
          keyspace={bruteKeyspace}
          preview={brutePreview}
          disabled={disabled}
          onChange={onBruteConfigChange}
        />
        <div className="source-footer">
          <div className="candidate-total">
            暴力枚举空间共 <strong>{formatBigCount(bruteKeyspace)}</strong> 条（流式零内存枚举）
          </div>
        </div>
      </div>

      <div
        id="attack-panel-rules"
        role="tabpanel"
        aria-labelledby="attack-tab-rules"
        className="tab-panel"
        hidden={mode !== "rules"}
      >
        <RulesAttack
          config={rulesConfig}
          baseWordCount={dictionaryCount}
          estimatedTotal={rulesEstimatedTotal}
          previewRows={rulesPreviewRows}
          disabled={disabled}
          onChange={onRulesConfigChange}
          onJumpToDictionary={() => onModeChange("dictionary")}
        />
        <div className="source-footer">
          <div className="candidate-total">
            规则展开预计上限 <strong>{formatBigCount(rulesEstimatedTotal)}</strong> 条（逐词流式去重）
          </div>
        </div>
      </div>
    </section>
  );
}
