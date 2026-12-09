import type { WordlistRecord } from "../../../core/types.ts";
import { formatNumber } from "../../format.ts";

interface PasteTextProps {
  text: string;
  lineCount: number;
  enabled: boolean;
  savedPasteLists: WordlistRecord[];
  selectedSavedIds: Set<string>;
  disabled?: boolean;
  onTextChange: (value: string) => void;
  onToggleEnabled: (enabled: boolean) => void;
  onSaveAsWordlist: () => void;
  onToggleSavedId: (id: string) => void;
}

export function PasteText({
  text,
  lineCount,
  enabled,
  savedPasteLists,
  selectedSavedIds,
  disabled,
  onTextChange,
  onToggleEnabled,
  onSaveAsWordlist,
  onToggleSavedId,
}: PasteTextProps) {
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
            <strong>启用下方粘贴内容参与碰撞</strong>
            <span>每行一条候选密码，空行自动忽略</span>
          </span>
        </span>
        <span className="pill tone-brand mono">当前 {formatNumber(lineCount)} 行</span>
      </label>

      <textarea
        className="text-area"
        value={text}
        disabled={disabled}
        placeholder={"每行输入一个候选密码，例如：\n123456\npassword2024\nMySecret!"}
        aria-label="粘贴候选密码"
        onChange={(e) => onTextChange(e.target.value)}
      />

      <div className="field-meta">
        <span>点击「开始碰撞」时也会自动保存为词表记录，便于下次复用。</span>
        <div style={{ display: "flex", gap: 8 }}>
          {text.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={disabled}
              onClick={() => onTextChange("")}
            >
              清空输入
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm"
            disabled={disabled || lineCount === 0}
            onClick={onSaveAsWordlist}
          >
            保存到词表库
          </button>
        </div>
      </div>

      {savedPasteLists.length > 0 && (
        <div style={{ marginTop: 4 }}>
          <p style={{ marginBottom: 8, fontSize: 12.5, color: "var(--muted)" }}>
            已保存的粘贴词表（可勾选复用）：
          </p>
          <div className="check-list">
            {savedPasteLists.map((list) => {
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
