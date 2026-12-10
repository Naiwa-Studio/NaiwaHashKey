import { useRef } from "react";
import type { ComponentType, KeyboardEvent, ReactNode } from "react";
import type {
  BruteForceConfig,
  MaskAttackConfig,
  RulesAttackConfig,
  SmartCluesConfig,
  UiAttackTab,
} from "../../core/types.ts";
import type { SmartCluesResult } from "../../core/smartClues.ts";
import type { VisualFormatBlock } from "../../core/crack/autoPipeline.ts";
import { formatBigCount } from "../format.ts";
import { IconBook, IconGrid, IconKey, IconWand, IconZap } from "../icons/Icons.tsx";
import { BlockBuilder } from "./AttackModes/BlockBuilder.tsx";
import { MaskAttack } from "./AttackModes/MaskAttack.tsx";
import { BruteForceAttack } from "./AttackModes/BruteForceAttack.tsx";
import { RulesAttack } from "./AttackModes/RulesAttack.tsx";
import { SmartCluesPanel } from "./AttackModes/SmartCluesPanel.tsx";

interface AttackModePanelProps {
  uiTab: UiAttackTab;
  onTabChange: (tab: UiAttackTab) => void;
  disabled?: boolean;
  /** Dictionary tab content (WordlistSourceTabs body) */
  dictionaryPanel: ReactNode;
  dictionaryCount: number;
  /** Toggle for automatic dictionary rule mutations inside Dictionary tab */
  dictionaryRulesEnabled: boolean;
  onDictionaryRulesEnabledChange: (enabled: boolean) => void;
  smartCluesConfig: SmartCluesConfig;
  smartCluesResult: SmartCluesResult;
  onSmartCluesChange: (next: SmartCluesConfig) => void;
  maskConfig: MaskAttackConfig;
  maskKeyspace: bigint;
  maskError: string | null;
  maskPreview: string[];
  onMaskConfigChange: (config: MaskAttackConfig) => void;
  /** Optional visual block builder for human-friendly format construction in Pro Mode */
  visualBlocks?: VisualFormatBlock[];
  onVisualBlocksChange?: (blocks: VisualFormatBlock[]) => void;
  useRawMaskSyntax?: boolean;
  onUseRawMaskSyntaxChange?: (raw: boolean) => void;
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
  /** Optional Special Acceleration panel (7z Precomputed Key Table + ZipCrypto Known-Plaintext Attack) */
  specialPanel?: ReactNode;
}

const MODE_TABS: Array<{
  key: UiAttackTab;
  Icon: ComponentType<{ size?: number }>;
  title: string;
  desc: string;
}> = [
  { key: "bruteforce", Icon: IconZap, title: "暴力破解", desc: "按字符与长度逐位试" },
  { key: "dictionary", Icon: IconBook, title: "字典破解", desc: "常用密码库 / 词表" },
  { key: "smart", Icon: IconWand, title: "智能联想", desc: "记得片段、生日、拼音" },
  { key: "mask", Icon: IconGrid, title: "按格式猜测", desc: "记得固定结构规律" },
  { key: "special", Icon: IconKey, title: "特殊加速", desc: "7z 预计算表 / ZIP 明文" },
];

export function AttackModePanel({
  uiTab,
  onTabChange,
  disabled,
  dictionaryPanel,
  dictionaryCount,
  dictionaryRulesEnabled,
  onDictionaryRulesEnabledChange,
  smartCluesConfig,
  smartCluesResult,
  onSmartCluesChange,
  maskConfig,
  maskKeyspace,
  maskError,
  maskPreview,
  onMaskConfigChange,
  visualBlocks,
  onVisualBlocksChange,
  useRawMaskSyntax = false,
  onUseRawMaskSyntaxChange,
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
  specialPanel,
}: AttackModePanelProps) {
  const tabRefs = useRef<Partial<Record<UiAttackTab, HTMLButtonElement | null>>>({});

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
      onTabChange(nextKey);
      tabRefs.current[nextKey]?.focus();
    }
  }

  return (
    <section className="card" aria-labelledby="attack-mode-title">
      <div className="section-header">
        <h3 id="attack-mode-title" style={{ marginBottom: 0 }}>
          选择找回方式
        </h3>
        {uiTab !== "special" && (
          <span className="pill tone-brand mono">预计尝试：{activeKeyspaceLabel}</span>
        )}
      </div>

      <div className="mode-switcher" role="tablist" aria-label="找回方式切换">
        {MODE_TABS.map((item, idx) => (
          <button
            key={item.key}
            ref={(el) => {
              tabRefs.current[item.key] = el;
            }}
            id={`attack-tab-${item.key}`}
            type="button"
            role="tab"
            aria-selected={uiTab === item.key}
            aria-controls={`attack-panel-${item.key}`}
            tabIndex={uiTab === item.key ? 0 : -1}
            className={`mode-tab${uiTab === item.key ? " active" : ""}`}
            disabled={disabled}
            onClick={() => onTabChange(item.key)}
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
        id="attack-panel-bruteforce"
        role="tabpanel"
        aria-labelledby="attack-tab-bruteforce"
        className="tab-panel"
        hidden={uiTab !== "bruteforce"}
      >
        <BruteForceAttack
          config={bruteConfig}
          charsetSize={bruteCharsetSize}
          keyspace={bruteKeyspace}
          preview={brutePreview}
          disabled={disabled}
          onChange={onBruteConfigChange}
        />
      </div>

      <div
        id="attack-panel-dictionary"
        role="tabpanel"
        aria-labelledby="attack-tab-dictionary"
        hidden={uiTab !== "dictionary"}
      >
        {dictionaryPanel}

        <div className="dict-rules-boost">
          <label className="check-item" style={{ padding: "10px 12px" }}>
            <span className="check-item-main">
              <input
                type="checkbox"
                checked={dictionaryRulesEnabled}
                disabled={disabled}
                onChange={(e) => onDictionaryRulesEnabledChange(e.target.checked)}
              />
              <span className="check-item-text">
                <strong>自动尝试常见变形（推荐）</strong>
                <span>对词表自动加首字母大写、123、年份（2020–2026）与常见符号</span>
              </span>
            </span>
            {dictionaryRulesEnabled && (
              <span className="pill tone-brand mono">约 {formatBigCount(rulesEstimatedTotal)} 条</span>
            )}
          </label>

          {dictionaryRulesEnabled && (
            <details className="inline-collapse" style={{ marginTop: 8 }}>
              <summary>自定义变形规则</summary>
              <div style={{ paddingTop: 10 }}>
                <RulesAttack
                  config={rulesConfig}
                  baseWordCount={dictionaryCount}
                  estimatedTotal={rulesEstimatedTotal}
                  previewRows={rulesPreviewRows}
                  disabled={disabled}
                  onChange={onRulesConfigChange}
                  onJumpToDictionary={() => undefined}
                />
              </div>
            </details>
          )}
        </div>
      </div>

      <div
        id="attack-panel-smart"
        role="tabpanel"
        aria-labelledby="attack-tab-smart"
        className="tab-panel"
        hidden={uiTab !== "smart"}
      >
        <SmartCluesPanel
          config={smartCluesConfig}
          result={smartCluesResult}
          disabled={disabled}
          onChange={onSmartCluesChange}
        />
      </div>

      <div
        id="attack-panel-mask"
        role="tabpanel"
        aria-labelledby="attack-tab-mask"
        className="tab-panel"
        hidden={uiTab !== "mask"}
      >
        {visualBlocks && onVisualBlocksChange && !useRawMaskSyntax ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <BlockBuilder
              blocks={visualBlocks}
              disabled={disabled}
              onChange={onVisualBlocksChange}
            />
            {onUseRawMaskSyntaxChange && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="link-btn"
                  disabled={disabled}
                  onClick={() => onUseRawMaskSyntaxChange(true)}
                >
                  切换到手动掩码语法（?d/?l/?1）→
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {visualBlocks && onUseRawMaskSyntaxChange && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="link-btn"
                  disabled={disabled}
                  onClick={() => onUseRawMaskSyntaxChange(false)}
                >
                  ← 切回可视化积木拼接（推荐）
                </button>
              </div>
            )}
            <MaskAttack
              config={maskConfig}
              keyspace={maskKeyspace}
              validationError={maskError}
              preview={maskPreview}
              disabled={disabled}
              onChange={onMaskConfigChange}
            />
          </div>
        )}
      </div>

      <div
        id="attack-panel-special"
        role="tabpanel"
        aria-labelledby="attack-tab-special"
        className="tab-panel"
        hidden={uiTab !== "special"}
      >
        {specialPanel}
      </div>
    </section>
  );
}
