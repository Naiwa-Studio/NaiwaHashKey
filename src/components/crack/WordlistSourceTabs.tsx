import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { ClueEstimate, ClueRuleOptions, WordlistRecord } from "../../core/types.ts";
import { formatNumber } from "../format.ts";
import { ImportFile } from "./WordlistSourceTabs/ImportFile.tsx";
import { PasteText } from "./WordlistSourceTabs/PasteText.tsx";
import { BuiltinList } from "./WordlistSourceTabs/BuiltinList.tsx";
import { CluesGenerator } from "./WordlistSourceTabs/CluesGenerator.tsx";

type TabKey = "import" | "paste" | "builtin" | "clues";

interface WordlistSourceTabsProps {
  wordlists: WordlistRecord[];
  selectedWordlistIds: Set<string>;
  pasteText: string;
  pasteLineCount: number;
  pasteEnabled: boolean;
  clues: string[];
  clueRules: ClueRuleOptions;
  cluesEnabled: boolean;
  clueEstimate: ClueEstimate;
  totalUniqueCandidates: number;
  isImporting: boolean;
  importError: string | null;
  resourceNotice?: string | null;
  disabled?: boolean;
  embedded?: boolean;
  onImportFiles: (files: FileList) => void;
  onToggleWordlistId: (id: string) => void;
  onDeleteWordlist: (id: string) => void;
  onPasteTextChange: (value: string) => void;
  onTogglePasteEnabled: (enabled: boolean) => void;
  onSavePasteWordlist: () => void;
  onCluesChange: (clues: string[]) => void;
  onClueRulesChange: (rules: ClueRuleOptions) => void;
  onToggleCluesEnabled: (enabled: boolean) => void;
  onSaveCluesWordlist: () => void;
}

export function WordlistSourceTabs({
  wordlists,
  selectedWordlistIds,
  pasteText,
  pasteLineCount,
  pasteEnabled,
  clues,
  clueRules,
  cluesEnabled,
  clueEstimate,
  totalUniqueCandidates,
  isImporting,
  importError,
  resourceNotice,
  disabled,
  embedded = false,
  onImportFiles,
  onToggleWordlistId,
  onDeleteWordlist,
  onPasteTextChange,
  onTogglePasteEnabled,
  onSavePasteWordlist,
  onCluesChange,
  onClueRulesChange,
  onToggleCluesEnabled,
  onSaveCluesWordlist,
}: WordlistSourceTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("builtin");
  const tabRefs = useRef<Partial<Record<TabKey, HTMLButtonElement | null>>>({});

  const importedLists = wordlists.filter((w) => w.source === "import");
  const savedPasteLists = wordlists.filter((w) => w.source === "paste");
  const builtinLists = wordlists.filter((w) => w.source === "builtin");
  const savedClueLists = wordlists.filter((w) => w.source === "clues");

  const countSelected = (lists: WordlistRecord[]) =>
    lists.reduce((sum, item) => sum + (selectedWordlistIds.has(item.id) ? item.count : 0), 0);

  const importCount = countSelected(importedLists);
  const pasteCount = (pasteEnabled ? pasteLineCount : 0) + countSelected(savedPasteLists);
  const builtinCount = countSelected(builtinLists);
  const cluesCount =
    (cluesEnabled && clues.length > 0 ? Math.min(clueEstimate.estimatedCount, clueEstimate.capLimit) : 0) +
    countSelected(savedClueLists);

  const tabs: Array<{ key: TabKey; label: string; count: number }> = [
    { key: "import", label: "导入文件", count: importCount },
    { key: "paste", label: "粘贴文本", count: pasteCount },
    { key: "builtin", label: "内置词表", count: builtinCount },
    { key: "clues", label: "线索生成", count: cluesCount },
  ];

  function handleSourceTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex = -1;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex >= 0) {
      event.preventDefault();
      const nextKey = tabs[nextIndex].key;
      setActiveTab(nextKey);
      tabRefs.current[nextKey]?.focus();
    }
  }

  const content = (
    <>
      {!embedded && (
        <div className="section-header">
          <div className="section-step">
            <span className="step-dot">3</span>
            <h3 id="wordlist-sources-title" style={{ marginBottom: 0 }}>
              词表来源
            </h3>
          </div>
          <span className="pill tone-muted">四个来源可多选叠加 · 自动合并去重</span>
        </div>
      )}

      {resourceNotice && (
        <div className="notice warning-notice" role="status" style={{ marginBottom: 12 }}>
          <strong>词表资源已按浏览器安全上限处理</strong>
          <p>{resourceNotice}</p>
        </div>
      )}

      <div className="tabs-bar" role="tablist" aria-label="词表来源切换">
        {tabs.map((tab, idx) => (
          <button
            key={tab.key}
            ref={(el) => {
              tabRefs.current[tab.key] = el;
            }}
            id={`wordlist-tab-${tab.key}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            aria-controls={`wordlist-panel-${tab.key}`}
            tabIndex={activeTab === tab.key ? 0 : -1}
            className={`tab-trigger${activeTab === tab.key ? " active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
            onKeyDown={(e) => handleSourceTabKeyDown(e, idx)}
          >
            <span className="tab-trigger-left">
              <span>{tab.label}</span>
            </span>
            <span className={`tab-count${tab.count > 0 ? " has-items" : ""}`}>
              {formatNumber(tab.count)}
            </span>
          </button>
        ))}
      </div>

      <div
        id="wordlist-panel-import"
        className="tab-panel"
        role="tabpanel"
        aria-labelledby="wordlist-tab-import"
        hidden={activeTab !== "import"}
      >
        <ImportFile
          importedLists={importedLists}
          selectedIds={selectedWordlistIds}
          isImporting={isImporting}
          importError={importError}
          disabled={disabled}
          onImportFiles={onImportFiles}
          onToggleId={onToggleWordlistId}
          onDeleteList={onDeleteWordlist}
        />
      </div>

      <div
        id="wordlist-panel-paste"
        className="tab-panel"
        role="tabpanel"
        aria-labelledby="wordlist-tab-paste"
        hidden={activeTab !== "paste"}
      >
        <PasteText
          text={pasteText}
          lineCount={pasteLineCount}
          enabled={pasteEnabled}
          savedPasteLists={savedPasteLists}
          selectedSavedIds={selectedWordlistIds}
          disabled={disabled}
          onTextChange={onPasteTextChange}
          onToggleEnabled={onTogglePasteEnabled}
          onSaveAsWordlist={onSavePasteWordlist}
          onToggleSavedId={onToggleWordlistId}
        />
      </div>

      <div
        id="wordlist-panel-builtin"
        className="tab-panel"
        role="tabpanel"
        aria-labelledby="wordlist-tab-builtin"
        hidden={activeTab !== "builtin"}
      >
        <BuiltinList
          builtinLists={builtinLists}
          selectedIds={selectedWordlistIds}
          disabled={disabled}
          onToggleId={onToggleWordlistId}
        />
      </div>

      <div
        id="wordlist-panel-clues"
        className="tab-panel"
        role="tabpanel"
        aria-labelledby="wordlist-tab-clues"
        hidden={activeTab !== "clues"}
      >
        <CluesGenerator
          clues={clues}
          rules={clueRules}
          enabled={cluesEnabled}
          estimate={clueEstimate}
          savedClueLists={savedClueLists}
          selectedSavedIds={selectedWordlistIds}
          disabled={disabled}
          onCluesChange={onCluesChange}
          onRulesChange={onClueRulesChange}
          onToggleEnabled={onToggleCluesEnabled}
          onSaveGenerated={onSaveCluesWordlist}
          onToggleSavedId={onToggleWordlistId}
        />
      </div>

      <div className="source-footer">
        <div className="candidate-total">
          当前候选密码共 <strong>{formatNumber(totalUniqueCandidates)}</strong> 条（已去重）
        </div>
        <div className="source-pills">
          {tabs
            .filter((tab) => tab.count > 0)
            .map((tab) => (
              <span key={tab.key} className="pill tone-success">
                {tab.label} · {formatNumber(tab.count)}
              </span>
            ))}
        </div>
      </div>
    </>
  );

  if (embedded) return <div>{content}</div>;
  return (
    <section className="card" aria-labelledby="wordlist-sources-title">
      {content}
    </section>
  );
}
