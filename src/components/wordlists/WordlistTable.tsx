import { useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { WordlistRecord, WordlistSourceType } from "../../core/types.ts";
import { formatDateTime, formatNumber } from "../format.ts";
import { IconPlus, IconSearch, IconTrash, IconX } from "../icons/Icons.tsx";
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
  const [query, setQuery] = useState("");

  const userCount = wordlists.filter((w) => !w.readonly).length;
  const totalEntries = wordlists.reduce((sum, w) => sum + w.count, 0);

  const sourceCounts = useMemo(() => {
    const counts: Record<"all" | WordlistSourceType, number> = {
      all: wordlists.length,
      builtin: 0,
      import: 0,
      paste: 0,
      clues: 0,
    };
    for (const w of wordlists) {
      counts[w.source] += 1;
    }
    return counts;
  }, [wordlists]);

  const visibleLists = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wordlists.filter((item) => {
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [wordlists, sourceFilter, query]);

  const isFiltered = query.trim().length > 0 || sourceFilter !== "all";

  function handleImportChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files && event.target.files.length > 0 && onImportFiles) {
      onImportFiles(event.target.files);
    }
    event.target.value = "";
  }

  return (
    <PageShell
      id="wordlists-title"
      title="密码词表"
      subtitle="管理内置公开高频字典与本地导入的 .txt 词表。"
      action={
        <div className="page-action-group">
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

      <div className="datatable-shell">
        <div className="filter-toolbar" role="toolbar" aria-label="词表筛选工具栏">
          <div className="filter-toolbar-left">
            <div className="search-input-wrap">
              <span className="search-input-icon" aria-hidden="true">
                <IconSearch size={14} />
              </span>
              <input
                type="search"
                className="text-input search-input-compact"
                value={query}
                placeholder="筛选词表名称或说明…"
                aria-label="搜索词表"
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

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
                  <span>{item.label}</span>
                  <span className="filter-pill-count mono">{sourceCounts[item.key]}</span>
                </button>
              ))}
            </div>

            {isFiltered && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setQuery("");
                  setSourceFilter("all");
                }}
              >
                重置
                <IconX size={13} />
              </button>
            )}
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
                  <th style={{ textAlign: "right" }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {visibleLists.map((item) => {
                  const badge = SOURCE_LABELS[item.source];
                  return (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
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
                      <td className="mono" style={{ fontSize: 12, color: "var(--muted)", whiteSpace: "nowrap" }}>
                        {item.readonly ? "随应用内置" : formatDateTime(item.createdAt)}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        {item.readonly ? (
                          <span className="muted-italic" style={{ fontSize: 12 }}>
                            只读内置
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={disabled}
                            onClick={() => onDeleteWordlist(item.id)}
                          >
                            <IconTrash size={12} />
                            删除
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {visibleLists.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 32 }}>
                      该来源下暂无词表。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="datatable-footer">
          <span>
            共显示 <strong className="mono">{formatNumber(visibleLists.length)}</strong> /{" "}
            <span className="mono">{formatNumber(wordlists.length)}</span> 个词表
          </span>
          <span>支持导入最大 5 MiB 的 .txt 字典</span>
        </div>
      </div>
    </PageShell>
  );
}
