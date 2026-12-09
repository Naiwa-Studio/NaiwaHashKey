import type { WordlistRecord } from "../../../core/types.ts";
import { formatNumber } from "../../format.ts";

interface BuiltinListProps {
  builtinLists: WordlistRecord[];
  selectedIds: Set<string>;
  disabled?: boolean;
  onToggleId: (id: string) => void;
}

export function BuiltinList({
  builtinLists,
  selectedIds,
  disabled,
  onToggleId,
}: BuiltinListProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ marginBottom: 2, fontSize: 13 }}>
        随应用内置的小型常用词表，只读不可编辑，适合作为快速首轮排查的起点。
      </p>

      <div className="check-list">
        {builtinLists.map((list) => {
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
                  <strong>{list.name}</strong>
                  <span>{list.description ?? `${formatNumber(list.count)} 条内置候选`}</span>
                </span>
              </span>
              <span className="table-actions">
                <span className="pill tone-brand">内置</span>
                <span className="pill tone-muted mono">{formatNumber(list.count)} 条</span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
