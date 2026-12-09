import { useState } from "react";
import type { KeyboardEvent } from "react";
import type { ClueEstimate, ClueRuleOptions, WordlistRecord } from "../../../core/types.ts";
import { formatNumber } from "../../format.ts";

interface CluesGeneratorProps {
  clues: string[];
  rules: ClueRuleOptions;
  enabled: boolean;
  estimate: ClueEstimate;
  savedClueLists: WordlistRecord[];
  selectedSavedIds: Set<string>;
  disabled?: boolean;
  onCluesChange: (clues: string[]) => void;
  onRulesChange: (rules: ClueRuleOptions) => void;
  onToggleEnabled: (enabled: boolean) => void;
  onSaveGenerated: () => void;
  onToggleSavedId: (id: string) => void;
}

const RULE_ITEMS: Array<{
  key: keyof ClueRuleOptions;
  title: string;
  example: string;
}> = [
  { key: "caseVariants", title: "大小写变换", example: "naiwa → Naiwa / NAIWA / nAiwa" },
  { key: "numberSuffixes", title: "常见数字与符号后缀", example: "naiwa → naiwa123 / naiwa2024 / naiwa!" },
  { key: "leetSpeak", title: "Leet 替换", example: "naiwa → n4iwa / na1wa" },
  { key: "combineClues", title: "多线索组合拼接", example: "姓名 + 生日 / 下划线与连字符拼接" },
];

export function CluesGenerator({
  clues,
  rules,
  enabled,
  estimate,
  savedClueLists,
  selectedSavedIds,
  disabled,
  onCluesChange,
  onRulesChange,
  onToggleEnabled,
  onSaveGenerated,
  onToggleSavedId,
}: CluesGeneratorProps) {
  const [draft, setDraft] = useState("");

const MAX_CLUE_INPUTS = 64;
const MAX_CLUE_DRAFT_CHARS = 8192;

  function commitDraft(raw: string) {
    const bounded = raw.length > MAX_CLUE_DRAFT_CHARS ? raw.slice(0, MAX_CLUE_DRAFT_CHARS) : raw;
    const seen = new Set(clues);
    const next = [...clues];
    const tokenRe = /[^,，\n\s]+/g;
    let match: RegExpExecArray | null;
    while (next.length < MAX_CLUE_INPUTS && (match = tokenRe.exec(bounded)) !== null) {
      const token = match[0].trim();
      if (token && !seen.has(token)) {
        seen.add(token);
        next.push(token);
      }
    }
    if (next.length === clues.length) {
      setDraft("");
      return;
    }
    onCluesChange(next);
    setDraft("");
    if (!enabled) onToggleEnabled(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === "," || event.key === "，") {
      event.preventDefault();
      commitDraft(draft);
    } else if (event.key === "Backspace" && draft === "" && clues.length > 0) {
      onCluesChange(clues.slice(0, -1));
    }
  }

  function removeClue(clue: string) {
    onCluesChange(clues.filter((item) => item !== clue));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label className="check-item" style={{ padding: "8px 12px" }}>
        <span className="check-item-main">
          <input
            type="checkbox"
            checked={enabled}
            disabled={disabled}
            onChange={(e) => onToggleEnabled(e.target.checked)}
          />
          <span className="check-item-text">
            <strong>启用线索生成变体参与碰撞</strong>
            <span>输入可能的关键词（姓名、生日、宠物、项目名等），按回车添加为标签</span>
          </span>
        </span>
        <span
          className={`pill mono ${
            estimate.exceedsCap
              ? "tone-danger"
              : estimate.exceedsWarning
                ? "tone-warning"
                : "tone-brand"
          }`}
        >
          预计 {formatNumber(estimate.estimatedCount)} 条
        </span>
      </label>

      <div className="field-row">
        <div className="tag-input-box" style={{ flex: 1 }}>
          {clues.map((clue) => (
            <span key={clue} className="clue-chip">
              <span>{clue}</span>
              <button
                type="button"
                disabled={disabled}
                aria-label={`移除线索 ${clue}`}
                onClick={() => removeClue(clue)}
              >
                ×
              </button>
            </span>
          ))}
          <input
            type="text"
            className="tag-inline-input"
            value={draft}
            disabled={disabled}
            placeholder={clues.length === 0 ? "输入线索词后按 Enter 添加，如：naiwa、1998、0520" : "继续添加线索词…"}
            aria-label="添加线索词"
            onChange={(e) => {
              const v = e.target.value;
              setDraft(v.length > MAX_CLUE_DRAFT_CHARS ? v.slice(0, MAX_CLUE_DRAFT_CHARS) : v);
            }}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (draft.trim()) commitDraft(draft);
            }}
          />
        </div>
        <button
          type="button"
          className="btn btn-sm"
          disabled={disabled || !draft.trim()}
          onClick={() => commitDraft(draft)}
        >
          添加
        </button>
      </div>

      <div className="rules-grid">
        {RULE_ITEMS.map((item) => {
          const checked = rules[item.key];
          return (
            <label key={item.key} className={`rule-card${checked ? " selected" : ""}`}>
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(e) =>
                  onRulesChange({
                    ...rules,
                    [item.key]: e.target.checked,
                  })
                }
              />
              <span>
                <strong>{item.title}</strong>
                <span>{item.example}</span>
              </span>
            </label>
          );
        })}
      </div>

      {estimate.exceedsWarning && (
        <div
          className={`notice ${estimate.exceedsCap ? "error-notice" : "warning-notice"}`}
          role="alert"
        >
          <strong>
            {estimate.exceedsCap
              ? `组合数量过大，已自动限制上限为 ${formatNumber(estimate.capLimit)} 条`
              : `预计生成 ${formatNumber(estimate.estimatedCount)} 条候选，浏览器碰撞耗时可能较长`}
          </strong>
          <p>
            建议精简线索数量或减少同时勾选的变换规则，避免浏览器内存占用过高。
          </p>
        </div>
      )}

      {estimate.preview.length > 0 && (
        <div>
          <div className="field-meta" style={{ marginTop: 0 }}>
            <span>生成样例预览（前 {estimate.preview.length} 条）：</span>
            <button
              type="button"
              className="btn btn-sm"
              disabled={disabled || clues.length === 0}
              onClick={onSaveGenerated}
            >
              保存生成结果到词表库
            </button>
          </div>
          <div className="preview-strip">
            {estimate.preview.map((sample) => (
              <span key={sample} className="preview-chip">
                {sample}
              </span>
            ))}
          </div>
        </div>
      )}

      {savedClueLists.length > 0 && (
        <div style={{ marginTop: 4 }}>
          <p style={{ marginBottom: 8, fontSize: 12.5, color: "var(--muted)" }}>
            已保存的线索生成词表（可勾选复用）：
          </p>
          <div className="check-list">
            {savedClueLists.map((list) => {
              const checked = selectedSavedIds.has(list.id);
              return (
                <label key={list.id} className={`check-item${checked ? " selected" : ""}`}>
                  <span className="check-item-main">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => onToggleSavedId(list.id)}
                    />
                    <span className="check-item-text">
                      <strong>{list.name}</strong>
                      <span>{formatNumber(list.count)} 条候选</span>
                    </span>
                  </span>
                  <span className="pill tone-muted mono">{formatNumber(list.count)}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
