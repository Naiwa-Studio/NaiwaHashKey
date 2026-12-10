import { useState } from "react";
import type { KeyboardEvent } from "react";
import type { SmartCluesConfig } from "../../../core/types.ts";
import type { SmartCluesResult } from "../../../core/smartClues.ts";
import { formatNumber } from "../../format.ts";

interface SmartCluesPanelProps {
  config: SmartCluesConfig;
  result: SmartCluesResult;
  disabled?: boolean;
  onChange: (next: SmartCluesConfig) => void;
}

function splitItems(raw: string): string[] {
  return raw
    .split(/[\s,，;；]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function SmartCluesPanel({
  config,
  result,
  disabled,
  onChange,
}: SmartCluesPanelProps) {
  const [wordDraft, setWordDraft] = useState("");
  const [dateDraft, setDateDraft] = useState("");
  const [numberDraft, setNumberDraft] = useState("");

  function commitTokens(
    field: "words" | "dates" | "numbers",
    draft: string,
    clearDraft: () => void,
  ) {
    const incoming = splitItems(draft);
    if (incoming.length === 0) return;
    const merged = Array.from(new Set([...config[field], ...incoming]));
    onChange({ ...config, [field]: merged });
    clearDraft();
  }

  function removeToken(field: "words" | "dates" | "numbers", value: string) {
    onChange({ ...config, [field]: config[field].filter((item) => item !== value) });
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    field: "words" | "dates" | "numbers",
    draft: string,
    clearDraft: () => void,
  ) {
    if (event.key === "Enter" || event.key === "," || event.key === "，") {
      event.preventDefault();
      commitTokens(field, draft, clearDraft);
    }
  }

  const hasAnyInput = config.words.length > 0 || config.dates.length > 0 || config.numbers.length > 0;

  return (
    <div className="smart-clues-wrap">
      <p className="mode-lead">
        填你记得的任何片段，软件自动按常见习惯排列组合，最可能命中的排在前面。
      </p>

      <div className="smart-field">
        <label htmlFor="smart-words-input" className="smart-field-label">
          <strong>1. 记得的词 / 姓名拼音 / 账号前缀</strong>
          <span>每填一个按回车，例如 abc、zhangsan、zs、love</span>
        </label>
        <div className="chip-input-row">
          <input
            id="smart-words-input"
            type="text"
            className="text-input"
            value={wordDraft}
            disabled={disabled}
            placeholder="输入如 abc、zhangsan，按回车添加"
            onChange={(e) => setWordDraft(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, "words", wordDraft, () => setWordDraft(""))}
            onBlur={() => commitTokens("words", wordDraft, () => setWordDraft(""))}
          />
          <button
            type="button"
            className="btn btn-sm"
            disabled={disabled || !wordDraft.trim()}
            onClick={() => commitTokens("words", wordDraft, () => setWordDraft(""))}
          >
            添加
          </button>
        </div>
        {config.words.length > 0 && (
          <div className="clue-chip-list">
            {config.words.map((word) => (
              <span key={word} className="clue-chip">
                <span>{word}</span>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`移除 ${word}`}
                  onClick={() => removeToken("words", word)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="smart-two-col">
        <div className="smart-field">
          <label htmlFor="smart-dates-input" className="smart-field-label">
            <strong>2. 生日 / 纪念日（可选）</strong>
            <span>自动拆解 19980520 / 980520 / 0520 / 1998</span>
          </label>
          <div className="chip-input-row">
            <input
              id="smart-dates-input"
              type="text"
              className="text-input mono"
              value={dateDraft}
              disabled={disabled}
              placeholder="如 19980520 或 1998-05-20"
              onChange={(e) => setDateDraft(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, "dates", dateDraft, () => setDateDraft(""))}
              onBlur={() => commitTokens("dates", dateDraft, () => setDateDraft(""))}
            />
            <button
              type="button"
              className="btn btn-sm"
              disabled={disabled || !dateDraft.trim()}
              onClick={() => commitTokens("dates", dateDraft, () => setDateDraft(""))}
            >
              添加
            </button>
          </div>
          {config.dates.length > 0 && (
            <div className="clue-chip-list">
              {config.dates.map((date) => (
                <span key={date} className="clue-chip mono">
                  <span>{date}</span>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`移除 ${date}`}
                    onClick={() => removeToken("dates", date)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="smart-field">
          <label htmlFor="smart-numbers-input" className="smart-field-label">
            <strong>3. 手机号 / 尾号 / 幸运数字（可选）</strong>
            <span>自动提取全号、后 4 位与后 6 位</span>
          </label>
          <div className="chip-input-row">
            <input
              id="smart-numbers-input"
              type="text"
              className="text-input mono"
              value={numberDraft}
              disabled={disabled}
              placeholder="如 888、666 或手机号"
              onChange={(e) => setNumberDraft(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, "numbers", numberDraft, () => setNumberDraft(""))}
              onBlur={() => commitTokens("numbers", numberDraft, () => setNumberDraft(""))}
            />
            <button
              type="button"
              className="btn btn-sm"
              disabled={disabled || !numberDraft.trim()}
              onClick={() => commitTokens("numbers", numberDraft, () => setNumberDraft(""))}
            >
              添加
            </button>
          </div>
          {config.numbers.length > 0 && (
            <div className="clue-chip-list">
              {config.numbers.map((num) => (
                <span key={num} className="clue-chip mono">
                  <span>{num}</span>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`移除 ${num}`}
                    onClick={() => removeToken("numbers", num)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="smart-options-grid">
        <label className={`rule-card${config.caseVariants ? " selected" : ""}`}>
          <input
            type="checkbox"
            checked={config.caseVariants}
            disabled={disabled}
            onChange={(e) => onChange({ ...config, caseVariants: e.target.checked })}
          />
          <span>
            <strong>大小写变化</strong>
            <span>abc / Abc / ABC</span>
          </span>
        </label>

        <label className={`rule-card${config.combineWithSeparators ? " selected" : ""}`}>
          <input
            type="checkbox"
            checked={config.combineWithSeparators}
            disabled={disabled}
            onChange={(e) => onChange({ ...config, combineWithSeparators: e.target.checked })}
          />
          <span>
            <strong>片段互拼 + 连接符</strong>
            <span>abc0520 / abc_520 / Abc@1998</span>
          </span>
        </label>

        <label className={`rule-card${config.commonSuffixes ? " selected" : ""}`}>
          <input
            type="checkbox"
            checked={config.commonSuffixes}
            disabled={disabled}
            onChange={(e) => onChange({ ...config, commonSuffixes: e.target.checked })}
          />
          <span>
            <strong>常见后缀补全</strong>
            <span>加 123 / 666 / 888 / 年份 / ! @</span>
          </span>
        </label>

        <label className={`rule-card${config.advancedVariants ? " selected" : ""}`}>
          <input
            type="checkbox"
            checked={config.advancedVariants}
            disabled={disabled}
            onChange={(e) => onChange({ ...config, advancedVariants: e.target.checked })}
          />
          <span>
            <strong>进阶变体</strong>
            <span>a→4 o→0、双倍重复、反转</span>
          </span>
        </label>
      </div>

      <div className="smart-trailing-row">
        <div>
          <strong style={{ fontSize: 13 }}>词尾补未知数字</strong>
          <span style={{ display: "block", fontSize: 12, color: "var(--muted)" }}>
            适合「确定是 abc 开头，后面跟了 1–4 位忘了的数字」
          </span>
        </div>
        <div className="segmented-control" role="group" aria-label="词尾补未知数字位数">
          {([0, 1, 2, 3, 4] as const).map((n) => (
            <button
              key={n}
              type="button"
              className={config.trailingDigitsMax === n ? "active" : ""}
              disabled={disabled}
              onClick={() => onChange({ ...config, trailingDigitsMax: n })}
            >
              {n === 0 ? "不补" : `1–${n}位`}
            </button>
          ))}
        </div>
      </div>

      {!hasAnyInput && (
        <div className="notice" role="status">
          <strong>先填至少 1 个词、生日或数字</strong>
          <p>例如只记得「abc」和生日「19980520」，填进去就会自动生成几百种常见密码组合。</p>
        </div>
      )}

      {result.preview.length > 0 && (
        <div>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            优先尝试样例（共 {formatNumber(result.totalCount)} 条{result.capped ? "，已达单次上限" : ""}）：
          </span>
          <div className="preview-strip">
            {result.preview.map((sample) => (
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
