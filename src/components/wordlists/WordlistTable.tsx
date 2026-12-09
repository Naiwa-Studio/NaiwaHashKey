import { useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { WordlistRecord, WordlistSourceType } from "../../core/types.ts";
import { formatDateTime, formatNumber } from "../format.ts";
import { IconPlus } from "../icons/Icons.tsx";
import { PageShell } from "../layout/PageShell.tsx";

interface WordlistTableProps {
  wordlists: WordlistRecord[];
  disabled?: boolean;
  onDeleteWordlist: (id: string) => void;
  onImportFiles?: (files: FileList) => void;
  onGoToCrack: () => void;
}

const SOURCE_LABELS: Record<WordlistSourceType, { label: string; tone: string }> = {
  builtin: { label: "内置", tone: "tone-brand" },
  import: { label: "导入", tone: "tone-success" },
  paste: { label: "粘贴", tone: "tone-warning" },
  clues: { label: "生成", tone: "tone-brand" },
};

export function WordlistTable({
  wordlists,
  disabled = false,
  onDeleteWordlist,
  onImportFiles,
  onGoToCrack,
}: WordlistTableProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [sourceFilter, setSourceFilter] = useState<"all" | WordlistSourceType>("all");

  const userCount = wordlists.filter((w) => !w.readonly).length;
  const totalEntries = wordlists.reduce((sum, w) => sum + w.count, 0);

  const visibleLists = useMemo(() => {
    if (sourceFilter === "all") return wordlists;
    return wordlists.filter((item) => item.source === sourceFilter);
  }, [wordlists, sourceFilter]);

  function handleImportChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files && event.target.files.length > 0 && onImportFiles) {
      onImportFiles(event.target.files);
    }
    event.target.value = "";
  }

  return (
    <PageShell
      id="wordlists-title"
      title="词表"
      action={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {onImportFiles && (
            <>
              <input
                ref={inputRef}
                hidden
                type="file"
                accept=".txt,text/plain"
                multiple
                onChange={handleImportChange}
              />
              <button
                type="button"
                className="btn btn-sm"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
              >
                <IconPlus size={14} />
                导入 .txt
              </button>
            </>
          )}
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoToCrack}>
            去破解
          </button>
        </div>
      }
    >
      <dl className="stats-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        <div>
          <dt>词表总数</dt>
          <dd>{wordlists.length}</dd>
        </div>
        <div>
          <dt>自定义词表</dt>
          <dd>{userCount}</dd>
        </div>
        <div>
          <dt>总计条目数</dt>
          <dd>{formatNumber(totalEntries)}</dd>
        </div>
      </dl>

      <div className="filter-toolbar">
        <div className="filter-pills" role="group" aria-label="来源筛选">
          {(
            [
              { key: "all", label: "全部" },
              { key: "builtin", label: "内置" },
              { key: "import", label: "导入" },
              { key: "paste", label: "粘贴" },
              { key: "clues", label: "生成" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              className={`filter-pill${sourceFilter === item.key ? " active" : ""}`}
              onClick={() => setSourceFilter(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <section className="card table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>名称</th>
                <th>来源</th>
                <th>条数</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {visibleLists.map((item) => {
                const badge = SOURCE_LABELS[item.source];
                return (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 650 }}>{item.name}</div>
                      {item.description && (
                        <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                          {item.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`pill ${badge.tone}`}>{badge.label}</span>
                    </td>
                    <td className="mono">{formatNumber(item.count)}</td>
                    <td className="mono" style={{ fontSize: 12.5, color: "var(--muted)", whiteSpace: "nowrap" }}>
                      {item.readonly ? "随应用内置" : formatDateTime(item.createdAt)}
                    </td>
                    <td>
                      {item.readonly ? (
                        <span className="muted-italic" style={{ fontSize: 12.5 }}>
                          只读内置
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={disabled}
                          onClick={() => onDeleteWordlist(item.id)}
                        >
                          删除
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {visibleLists.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                    该来源下暂无词表。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </PageShell>
  );
}
