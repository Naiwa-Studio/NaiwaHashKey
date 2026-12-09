import { useMemo, useState } from "react";
import type { AttackMode, HistoryRecord } from "../../core/types.ts";
import { formatDateTime, formatDuration, formatNumber } from "../format.ts";
import { IconHistory } from "../icons/Icons.tsx";
import { PageShell } from "../layout/PageShell.tsx";

interface HistoryTableProps {
  records: HistoryRecord[];
  savePlaintextPassword: boolean;
  onDeleteOne: (id: string) => void;
  onClearAll: () => void;
  onGoToCrack: () => void;
}

type StatusFilter = "all" | "found" | "exhausted" | "cancelled" | "error";

const ATTACK_MODE_LABEL: Record<AttackMode, string> = {
  dictionary: "字典",
  mask: "掩码",
  bruteforce: "暴力",
  rules: "规则",
};

export function HistoryTable({
  records,
  savePlaintextPassword,
  onDeleteOne,
  onClearAll,
  onGoToCrack,
}: HistoryTableProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((record) => {
      if (statusFilter !== "all" && record.status !== statusFilter) return false;
      if (!q) return true;
      return (
        record.fileName.toLowerCase().includes(q) ||
        record.encryptionLabel.toLowerCase().includes(q)
      );
    });
  }, [records, query, statusFilter]);

  async function copyPassword(record: HistoryRecord) {
    if (!savePlaintextPassword || !record.passwordSaved || record.password === null) return;
    try {
      await navigator.clipboard.writeText(record.password);
      setCopiedId(record.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === record.id ? null : prev)), 1600);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <PageShell
      id="history-title"
      title="历史"
      action={
        records.length > 0 && !confirmClear ? (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirmClear(true)}
          >
            清空全部
          </button>
        ) : undefined
      }
    >
      {confirmClear && (
        <div className="confirm-bar" role="alert">
          <span>确定要清空全部 {formatNumber(records.length)} 条本地历史记录吗？此操作不可恢复。</span>
          <div className="table-actions">
            <button type="button" className="btn btn-sm" onClick={() => setConfirmClear(false)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                onClearAll();
                setConfirmClear(false);
              }}
            >
              确认清空
            </button>
          </div>
        </div>
      )}

      {records.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <IconHistory size={22} />
          </div>
          <h3>暂无历史记录</h3>
          <p>完成找回后，时间、算法与结果会自动保存在本地。</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoToCrack}>
            去破解
          </button>
        </div>
      ) : (
        <>
          <div className="filter-toolbar">
            <div className="filter-pills" role="group" aria-label="状态筛选">
              {(
                [
                  { key: "all", label: "全部" },
                  { key: "found", label: "成功" },
                  { key: "exhausted", label: "未命中" },
                  { key: "cancelled", label: "已取消" },
                  { key: "error", label: "失败" },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`filter-pill${statusFilter === item.key ? " active" : ""}`}
                  onClick={() => setStatusFilter(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="text-input"
              style={{ maxWidth: 240 }}
              value={query}
              placeholder="搜索文件名或加密类型…"
              aria-label="搜索历史记录"
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <section className="card table-card">
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>文件名</th>
                    <th>加密 / 模式</th>
                    <th>状态</th>
                    <th>密码</th>
                    <th>统计</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => {
                    const statusLabel =
                      record.status === "found"
                        ? "成功"
                        : record.status === "cancelled"
                          ? "已取消"
                          : record.status === "error"
                            ? "失败"
                            : "未命中";
                    const statusTone =
                      record.status === "found"
                        ? "tone-success"
                        : record.status === "cancelled"
                          ? "tone-muted"
                          : record.status === "error"
                            ? "tone-danger"
                            : "tone-warning";
                    const hasPassword =
                      savePlaintextPassword &&
                      record.status === "found" &&
                      record.passwordSaved &&
                      record.password !== null;

                    return (
                      <tr key={record.id}>
                        <td className="mono" style={{ whiteSpace: "nowrap", fontSize: 12.5 }}>
                          {formatDateTime(record.timestamp)}
                        </td>
                        <td
                          style={{
                            fontWeight: 600,
                            maxWidth: 210,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={record.fileName}
                        >
                          {record.fileName}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <div>{record.encryptionLabel}</div>
                          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 4 }}>
                            {record.archiveFormat && (
                              <span className="pill tone-brand mono" style={{ fontSize: 10.5 }}>
                                {record.archiveFormat.toUpperCase()}
                              </span>
                            )}
                            {record.attackMode && (
                              <span className="pill tone-muted" style={{ fontSize: 10.5 }}>
                                {ATTACK_MODE_LABEL[record.attackMode]}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={`pill ${statusTone}`}>{statusLabel}</span>
                        </td>
                        <td>
                          {hasPassword ? (
                            <code className="mono" style={{ color: "var(--success)", fontWeight: 700 }}>
                              {record.password === "" ? "(空密码)" : record.password}
                            </code>
                          ) : (
                            <span className="muted-italic">
                              {record.status === "found" ? "未保存" : "—"}
                            </span>
                          )}
                        </td>
                        <td className="mono" style={{ fontSize: 12, color: "var(--muted)", whiteSpace: "nowrap" }}>
                          {formatNumber(record.attempts)} 次 · {formatDuration(record.elapsedMs)}
                        </td>
                        <td>
                          <div className="table-actions">
                            {hasPassword && (
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => void copyPassword(record)}
                              >
                                {copiedId === record.id ? "已复制" : "复制"}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => onDeleteOne(record.id)}
                            >
                              删除
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 24 }}>
                        没有符合当前筛选条件的历史记录。
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}
