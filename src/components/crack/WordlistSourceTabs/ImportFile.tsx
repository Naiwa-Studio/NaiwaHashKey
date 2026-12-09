import { useRef } from "react";
import type { ChangeEvent } from "react";
import type { WordlistRecord } from "../../../core/types.ts";
import { formatNumber } from "../../format.ts";

interface ImportFileProps {
  importedLists: WordlistRecord[];
  selectedIds: Set<string>;
  isImporting: boolean;
  importError: string | null;
  disabled?: boolean;
  onImportFiles: (files: FileList) => void;
  onToggleId: (id: string) => void;
  onDeleteList?: (id: string) => void;
}

export function ImportFile({
  importedLists,
  selectedIds,
  isImporting,
  importError,
  disabled,
  onImportFiles,
  onToggleId,
  onDeleteList,
}: ImportFileProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files && event.target.files.length > 0) {
      onImportFiles(event.target.files);
    }
    event.target.value = "";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <input
        ref={inputRef}
        hidden
        type="file"
        accept=".txt,text/plain"
        multiple
        onChange={handleChange}
      />

      <div className="field-row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        <p style={{ marginBottom: 0, fontSize: 13 }}>
          支持多选 <code>.txt</code> 词表文件（每行一个密码），导入后将保存在本地词表库中供下次直接勾选复用。
        </p>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={disabled || isImporting}
          onClick={() => inputRef.current?.click()}
        >
          {isImporting ? "正在导入…" : "+ 选择 .txt 文件"}
        </button>
      </div>

      {importError && (
        <div className="notice error-notice" role="alert">
          <strong>导入失败</strong>
          <p>{importError}</p>
        </div>
      )}

      {importedLists.length === 0 ? (
        <p style={{ marginBottom: 0, color: "var(--muted)", fontSize: 13 }}>
          暂未导入任何文件词表。点击右上角按钮可一次导入多个 <code>.txt</code> 密码本。
        </p>
      ) : (
        <div className="check-list">
          {importedLists.map((list) => {
            const checked = selectedIds.has(list.id);
            return (
              <label key={list.id} className={`check-item${checked ? " selected" : ""}`}>
                <span className="check-item-main">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggleId(list.id)}
                  />
                  <span className="check-item-text">
                    <strong title={list.name}>{list.name}</strong>
                    <span>约 {formatNumber(list.count)} 条候选密码</span>
                  </span>
                </span>
                <span className="table-actions">
                  <span className="pill tone-muted mono">{formatNumber(list.count)}</span>
                  {onDeleteList && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={disabled}
                      aria-label={`删除 ${list.name}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onDeleteList(list.id);
                      }}
                    >
                      删除
                    </button>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
