import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SevenZipCrackTarget } from "../../../core/types.ts";
import {
  buildSevenZipKeyTableInWorker,
  crackSevenZipWithKeyTables,
  decodeSevenZipKeyTable,
  deleteSevenZipKeyTable,
  encodeSevenZipKeyTable,
  getSevenZipKeyTable,
  isSevenZipTargetTableCompatible,
  listSevenZipKeyTables,
  mergeSevenZipKeyEntries,
  N7KT_DEFAULT_CYCLES_POWER,
  N7KT_FILE_EXTENSION,
  saveSevenZipKeyTable,
} from "../../../core/crack/sevenZipKeyTable.ts";
import type {
  SevenZipKeyTable,
  SevenZipKeyTableMeta,
  SevenZipTableBuildProgress,
  SevenZipTableCrackProgress,
  SevenZipTableCrackResult,
} from "../../../core/crack/sevenZipKeyTable.ts";
import { formatHumanSpeed } from "../../../core/crack/autoPipeline.ts";
import { BUILTIN_WORDLISTS, getBuiltinEntries, parseWordlistTextDetailed } from "../../../core/wordlist.ts";
import type { StoredWordlist } from "../../../core/wordlist.ts";
import { formatBytes, formatDuration, formatEta, formatNumber } from "../../format.ts";

interface SevenZipKeyTablePanelProps {
  target: SevenZipCrackTarget | null;
  userWordlists: StoredWordlist[];
  disabled?: boolean;
  onFoundPassword?: (
    password: string,
    stats: { tried: number; total: number; elapsedMs: number; avgSpeed: number },
  ) => void;
  onTablesChanged?: (tables: SevenZipKeyTableMeta[]) => void;
}

type BuildSourceKind = "builtin" | "user" | "paste";

function triggerBinaryDownload(bytes: Uint8Array, filename: string): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function SevenZipKeyTablePanel({
  target,
  userWordlists,
  disabled,
  onFoundPassword,
  onTablesChanged,
}: SevenZipKeyTablePanelProps) {
  const [tables, setTables] = useState<SevenZipKeyTableMeta[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "warn" | "error"; text: string } | null>(null);

  // Build state
  const [buildSource, setBuildSource] = useState<BuildSourceKind>("builtin");
  const [selectedBuiltinId, setSelectedBuiltinId] = useState<string>(BUILTIN_WORDLISTS[0]?.id ?? "builtin-top100");
  const [selectedUserId, setSelectedUserId] = useState<string>(userWordlists[0]?.id ?? "");
  const [pasteText, setPasteText] = useState("");
  const [tableName, setTableName] = useState("");
  const [cyclesPower, setCyclesPower] = useState<number>(target?.numCyclesPower ?? N7KT_DEFAULT_CYCLES_POWER);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildProgress, setBuildProgress] = useState<SevenZipTableBuildProgress | null>(null);
  const buildAbortRef = useRef<AbortController | null>(null);

  // Crack / Lookup state
  const [isCracking, setIsCracking] = useState(false);
  const [crackProgress, setCrackProgress] = useState<SevenZipTableCrackProgress | null>(null);
  const [crackResult, setCrackResult] = useState<SevenZipTableCrackResult | null>(null);
  const crackAbortRef = useRef<AbortController | null>(null);

  const compat = useMemo(
    () => (target ? isSevenZipTargetTableCompatible(target) : null),
    [target],
  );

  useEffect(() => {
    if (target && compat?.compatible) {
      setCyclesPower(target.numCyclesPower);
    }
  }, [target, compat?.compatible]);

  useEffect(() => {
    if (userWordlists.length > 0 && !userWordlists.some((w) => w.id === selectedUserId)) {
      setSelectedUserId(userWordlists[0].id);
    }
  }, [userWordlists, selectedUserId]);

  const refreshTables = useCallback(async () => {
    try {
      const list = await listSevenZipKeyTables();
      setTables(list);
      onTablesChanged?.(list);
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: `读取本地预计算表失败：${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }, [onTablesChanged]);

  useEffect(() => {
    void refreshTables();
  }, [refreshTables]);

  const matchingTables = useMemo(() => {
    if (!target || !compat?.compatible) return [];
    return tables.filter((t) => t.numCyclesPower === target.numCyclesPower && t.saltHex === "");
  }, [tables, target, compat]);

  const totalMatchingEntries = useMemo(
    () => matchingTables.reduce((acc, t) => acc + t.count, 0),
    [matchingTables],
  );

  const selectedBuildPasswords = useMemo(() => {
    if (buildSource === "builtin") {
      return getBuiltinEntries(selectedBuiltinId);
    }
    if (buildSource === "user") {
      return userWordlists.find((w) => w.id === selectedUserId)?.entries ?? [];
    }
    return parseWordlistTextDetailed(pasteText).entries;
  }, [buildSource, selectedBuiltinId, selectedUserId, userWordlists, pasteText]);

  const handleBuildTable = async () => {
    if (isBuilding || isCracking) return;
    if (selectedBuildPasswords.length === 0) {
      setStatusMessage({ tone: "warn", text: "请先选择或输入至少 1 条密码再生成预计算表。" });
      return;
    }

    setStatusMessage(null);
    setIsBuilding(true);
    const controller = new AbortController();
    buildAbortRef.current = controller;

    const defaultName =
      tableName.trim() ||
      (buildSource === "builtin"
        ? `${BUILTIN_WORDLISTS.find((b) => b.id === selectedBuiltinId)?.name ?? "内置密码本"} (2^${cyclesPower})`
        : buildSource === "user"
          ? `${userWordlists.find((w) => w.id === selectedUserId)?.name ?? "自选密码本"} (2^${cyclesPower})`
          : `自定义预计算表 (2^${cyclesPower})`);

    try {
      const outcome = await buildSevenZipKeyTableInWorker({
        passwords: selectedBuildPasswords,
        numCyclesPower: cyclesPower,
        signal: controller.signal,
        onProgress: (p) => setBuildProgress(p),
      });

      if (outcome.entries.length > 0) {
        await saveSevenZipKeyTable({
          name: outcome.cancelled ? `${defaultName}（部分）` : defaultName,
          numCyclesPower: cyclesPower,
          entries: outcome.entries,
        });
        await refreshTables();
        setTableName("");
        setStatusMessage({
          tone: "info",
          text: outcome.cancelled
            ? `已停止生成，并自动保存已计算完成的 ${formatNumber(outcome.entries.length)} 条密钥。`
            : `预计算密钥表「${defaultName}」已保存，共 ${formatNumber(outcome.entries.length)} 条（耗时 ${formatDuration(outcome.elapsedMs)}）。`,
        });
      } else {
        setStatusMessage({ tone: "warn", text: "已取消生成，未保存空表。" });
      }
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: `生成失败：${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setIsBuilding(false);
      setBuildProgress(null);
      buildAbortRef.current = null;
    }
  };

  const handleImportTableFile = async (file: File) => {
    setStatusMessage(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const decoded = decodeSevenZipKeyTable(bytes, {
        name: file.name.replace(/\.n7kt$/i, ""),
      });
      await saveSevenZipKeyTable({
        name: decoded.name,
        numCyclesPower: decoded.numCyclesPower,
        salt: decoded.salt,
        entries: decoded.entries,
      });
      await refreshTables();
      setStatusMessage({
        tone: "info",
        text: `已导入「${decoded.name}」，包含 ${formatNumber(decoded.count)} 条预计算密钥（2^${decoded.numCyclesPower}）。`,
      });
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleExportTable = async (meta: SevenZipKeyTableMeta) => {
    try {
      const full = await getSevenZipKeyTable(meta.id);
      if (!full) return;
      const bytes = encodeSevenZipKeyTable({
        numCyclesPower: full.numCyclesPower,
        salt: full.salt,
        entries: full.entries,
      });
      const safeName = full.name.replace(/[\\/:*?"<>|]+/g, "_");
      triggerBinaryDownload(bytes, `${safeName}${N7KT_FILE_EXTENSION}`);
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: `导出失败：${err instanceof Error ? err.message : String(err)}`,
      });
    }
  };

  const handleDeleteTable = async (meta: SevenZipKeyTableMeta) => {
    try {
      await deleteSevenZipKeyTable(meta.id);
      await refreshTables();
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: `删除失败：${err instanceof Error ? err.message : String(err)}`,
      });
    }
  };

  const handleRunLookup = async (tableIds?: string[]) => {
    if (!target || !compat?.compatible || isCracking || isBuilding) return;
    setStatusMessage(null);
    setCrackResult(null);
    setIsCracking(true);
    const controller = new AbortController();
    crackAbortRef.current = controller;

    try {
      const targetIds = tableIds ?? matchingTables.map((t) => t.id);
      const loaded: SevenZipKeyTable[] = [];
      for (const id of targetIds) {
        const full = await getSevenZipKeyTable(id);
        if (full) loaded.push(full);
      }

      // Deduplicate across multiple selected tables in memory
      const mergedEntries = loaded.reduce(
        (acc, t) => mergeSevenZipKeyEntries(acc, t.entries),
        [] as SevenZipKeyTable["entries"],
      );
      const combinedTable: SevenZipKeyTable = {
        id: "combined",
        name: "合并查表",
        numCyclesPower: target.numCyclesPower,
        salt: new Uint8Array(),
        saltHex: "",
        count: mergedEntries.length,
        byteLength: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        entries: mergedEntries,
      };

      const res = await crackSevenZipWithKeyTables({
        target,
        tables: [combinedTable],
        signal: controller.signal,
        onProgress: (p) => setCrackProgress(p),
      });
      setCrackResult(res);
      if (res.status === "found" && res.password !== undefined) {
        onFoundPassword?.(res.password, {
          tried: res.tried,
          total: res.total,
          elapsedMs: res.elapsedMs,
          avgSpeed: res.avgSpeed,
        });
      }
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: `查表失败：${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setIsCracking(false);
      crackAbortRef.current = null;
    }
  };

  const busy = Boolean(disabled) || isBuilding || isCracking;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <p className="mode-lead" style={{ margin: 0 }}>
        7-Zip 默认不加盐且固定做 524,288 次 SHA-256 运算。提前把常用密码对应的 AES 密钥算好存进本地表，以后遇到同参数的 7z 压缩包可以直接跳过 52 万次哈希，<strong>毫秒级查表（提速数百至上千倍）</strong>。
      </p>

      {/* Compatibility status with current archive */}
      {target ? (
        compat?.compatible ? (
          <div className="notice" role="status">
            <strong>✅ 当前 7z 压缩包支持预计算密钥表（无盐 · 2^{compat.numCyclesPower}）</strong>
            <p>
              {matchingTables.length > 0
                ? `本地已有 ${matchingTables.length} 份匹配密钥表，共 ${formatNumber(totalMatchingEntries)} 条密钥，可直接秒级查表。`
                : "本地还没有匹配的密钥表，点击下方从内置密码本快速生成一份，之后所有标准 7z 包都能无限次秒级复用。"}
            </p>
            {matchingTables.length > 0 && (
              <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy}
                  onClick={() => void handleRunLookup()}
                >
                  ⚡ 立即极速查表（共 {formatNumber(totalMatchingEntries)} 条）
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="notice warning-notice" role="status">
            <strong>当前 7z 压缩包无法复用通用预计算表</strong>
            <p>{compat?.reason}</p>
          </div>
        )
      ) : (
        <div className="notice" role="status">
          <strong>提示：当前未载入 7z 压缩包</strong>
          <p>你依然可以提前生成或导入 `.n7kt` 密钥表；下次拖入任意默认参数（2^19 无盐）的 7z 压缩包时会自动就绪。</p>
        </div>
      )}

      {/* Active lookup progress / result */}
      {isCracking && crackProgress && (
        <div className="subcard">
          <div className="runner-bar" style={{ marginBottom: 8 }}>
            <strong>⚡ 正在极速查表校验…</strong>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => crackAbortRef.current?.abort()}
            >
              停止
            </button>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${crackProgress.total > 0 ? Math.min(100, (crackProgress.tried / crackProgress.total) * 100) : 0}%`,
              }}
            />
          </div>
          <div className="simple-telemetry-row" style={{ marginTop: 8 }}>
            <span>速度：<strong>{formatHumanSpeed(crackProgress.speed)}</strong></span>
            <span>进度：<strong>{formatNumber(crackProgress.tried)} / {formatNumber(crackProgress.total)}</strong></span>
            <span>耗时：<strong>{formatDuration(crackProgress.elapsedMs)}</strong></span>
          </div>
        </div>
      )}

      {crackResult && !isCracking && (
        <div
          className={`notice ${crackResult.status === "found" ? "" : "warning-notice"}`}
          role="status"
        >
          {crackResult.status === "found" ? (
            <>
              <strong>🎉 预计算表秒级命中密码：{crackResult.password || "(空密码)"}</strong>
              <p>
                耗时仅 {formatDuration(crackResult.elapsedMs)}，共校验 {formatNumber(crackResult.tried)} 条密钥（速度 {formatHumanSpeed(crackResult.avgSpeed)}）。
              </p>
            </>
          ) : crackResult.status === "exhausted" ? (
            <>
              <strong>本次查表未命中（已尝试 {formatNumber(crackResult.tried)} 条，耗时 {formatDuration(crackResult.elapsedMs)}）</strong>
              <p>密码不在当前预计算表中，可以补充生成更大的密码本表，或切回智能联想 / 暴力破解。</p>
            </>
          ) : crackResult.status === "cancelled" ? (
            <strong>已停止查表。</strong>
          ) : (
            <>
              <strong>查表出错</strong>
              <p>{crackResult.errorMessage}</p>
            </>
          )}
        </div>
      )}

      {statusMessage && (
        <div
          className={`notice ${statusMessage.tone === "error" ? "error-notice" : statusMessage.tone === "warn" ? "warning-notice" : ""}`}
          role="status"
        >
          <p style={{ margin: 0 }}>{statusMessage.text}</p>
        </div>
      )}

      {/* Saved tables list */}
      <div className="subcard">
        <div className="section-header" style={{ marginBottom: 10 }}>
          <strong style={{ fontSize: 13.5 }}>本地已保存的 7z 预计算密钥表（{tables.length}）</strong>
          <label className="btn btn-sm" style={{ cursor: busy ? "not-allowed" : "pointer" }}>
            导入 .n7kt 文件
            <input
              hidden
              type="file"
              accept=".n7kt"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImportTableFile(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {tables.length === 0 ? (
          <p className="muted-copy" style={{ margin: 0 }}>
            还没有本地密钥表。建议先用下方「从密码本生成」预计算常用 Top 100 / Top 1000，几秒钟就能生成完毕并永久复用。
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {tables.map((t) => {
              const isMatch = Boolean(
                target && compat?.compatible && t.numCyclesPower === target.numCyclesPower && t.saltHex === "",
              );
              return (
                <div
                  key={t.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid var(--border)",
                    background: "var(--surface)",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: 13.5 }}>{t.name}</strong>
                      <span className="pill mono">2^{t.numCyclesPower}</span>
                      {isMatch && <span className="pill tone-success">匹配当前 7z</span>}
                    </div>
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>
                      {formatNumber(t.count)} 条密钥 · {formatBytes(t.byteLength)}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {isMatch && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busy}
                        onClick={() => void handleRunLookup([t.id])}
                      >
                        查表
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={busy}
                      onClick={() => void handleExportTable(t)}
                    >
                      导出
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busy}
                      onClick={() => void handleDeleteTable(t)}
                    >
                      删除
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Builder */}
      <div className="subcard">
        <strong style={{ fontSize: 13.5, display: "block", marginBottom: 10 }}>
          从密码本生成新的 7z 预计算表
        </strong>

        <div className="segmented-control" role="group" aria-label="预计算密码来源" style={{ marginBottom: 10 }}>
          <button
            type="button"
            className={buildSource === "builtin" ? "active" : ""}
            disabled={busy}
            onClick={() => setBuildSource("builtin")}
          >
            内置常用库
          </button>
          <button
            type="button"
            className={buildSource === "user" ? "active" : ""}
            disabled={busy || userWordlists.length === 0}
            onClick={() => setBuildSource("user")}
          >
            我的密码本 ({userWordlists.length})
          </button>
          <button
            type="button"
            className={buildSource === "paste" ? "active" : ""}
            disabled={busy}
            onClick={() => setBuildSource("paste")}
          >
            粘贴密码
          </button>
        </div>

        {buildSource === "builtin" && (
          <div className="field-row" style={{ marginBottom: 10 }}>
            <label htmlFor="n7kt-builtin-select">选择内置密码本</label>
            <select
              id="n7kt-builtin-select"
              className="input"
              disabled={busy}
              value={selectedBuiltinId}
              onChange={(e) => setSelectedBuiltinId(e.target.value)}
            >
              {BUILTIN_WORDLISTS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}（{formatNumber(w.count)} 条）
                </option>
              ))}
            </select>
          </div>
        )}

        {buildSource === "user" && (
          <div className="field-row" style={{ marginBottom: 10 }}>
            <label htmlFor="n7kt-user-select">选择自定义密码本</label>
            <select
              id="n7kt-user-select"
              className="input"
              disabled={busy}
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              {userWordlists.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}（{formatNumber(w.count)} 条）
                </option>
              ))}
            </select>
          </div>
        )}

        {buildSource === "paste" && (
          <div className="field-row" style={{ marginBottom: 10 }}>
            <label htmlFor="n7kt-paste-area">每行一条密码</label>
            <textarea
              id="n7kt-paste-area"
              className="input mono"
              rows={4}
              disabled={busy}
              placeholder={"123456\npassword\n666666"}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
            />
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: 10, marginBottom: 10 }}>
          <div className="field-row">
            <label htmlFor="n7kt-name-input">密钥表名称（可选）</label>
            <input
              id="n7kt-name-input"
              className="input"
              type="text"
              disabled={busy}
              placeholder="例如：常用中文解压码"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
            />
          </div>
          <div className="field-row">
            <label htmlFor="n7kt-cycles-select">7z 迭代指数</label>
            <select
              id="n7kt-cycles-select"
              className="input"
              disabled={busy}
              value={cyclesPower}
              onChange={(e) => setCyclesPower(Number(e.target.value))}
            >
              <option value={19}>2^19（7-Zip 默认）</option>
              <option value={18}>2^18</option>
              <option value={20}>2^20</option>
              {target && ![18, 19, 20].includes(target.numCyclesPower) && (
                <option value={target.numCyclesPower}>2^{target.numCyclesPower}（当前文件）</option>
              )}
            </select>
          </div>
        </div>

        {isBuilding && buildProgress ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="runner-bar">
              <span>
                正在后台预计算：<strong>{formatNumber(buildProgress.done)} / {formatNumber(buildProgress.total)}</strong>
                {buildProgress.currentPassword ? `（${buildProgress.currentPassword}）` : ""}
              </span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => buildAbortRef.current?.abort()}
              >
                停止并保存已算部分
              </button>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${buildProgress.total > 0 ? Math.min(100, (buildProgress.done / buildProgress.total) * 100) : 0}%`,
                }}
              />
            </div>
            <div className="simple-telemetry-row">
              <span>计算速度：<strong>{buildProgress.speed.toFixed(1)} 条/秒</strong></span>
              <span>预计剩余：<strong>{formatEta(buildProgress.etaSeconds)}</strong></span>
            </div>
          </div>
        ) : (
          <div className="runner-bar">
            <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
              待计算 {formatNumber(selectedBuildPasswords.length)} 条密码（随时可点停止保留已算部分）。
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || selectedBuildPasswords.length === 0}
              onClick={() => void handleBuildTable()}
            >
              开始后台生成密钥表
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
