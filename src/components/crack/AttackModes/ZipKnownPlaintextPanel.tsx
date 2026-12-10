import { useEffect, useMemo, useRef, useState } from "react";
import type { ZipCryptoCrackTarget } from "../../../core/types.ts";
import {
  listZipCryptoEntries,
  loadZipCryptoTargetByName,
  readUnencryptedZipRawEntry,
} from "../../../core/zip.ts";
import type { ZipCryptoEntryRecord } from "../../../core/zip.ts";
import {
  buildDeflatePlaintextCandidates,
  decryptZipArchiveWithKeys,
  KNOWN_FILE_HEADER_PRESETS,
  parseHexBytes,
  runZipKnownPlaintextAttack,
  ZIP_KPA_MIN_PLAINTEXT_BYTES,
} from "../../../core/crack/zipKnownPlaintext.ts";
import type { ZipKpaProgress, ZipKpaResult } from "../../../core/crack/zipKnownPlaintext.ts";
import { formatBytes, formatDuration, formatEta, formatNumber } from "../../format.ts";

interface ZipKnownPlaintextPanelProps {
  archiveFile: File | null;
  defaultTarget: ZipCryptoCrackTarget | null;
  disabled?: boolean;
  onKeysRecovered?: (keysHex: string) => void;
}

type PlainInputMode = "file" | "plain-zip" | "manual";
type ManualEncoding = "hex" | "utf8";

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function ZipKnownPlaintextPanel({
  archiveFile,
  defaultTarget,
  disabled,
  onKeysRecovered,
}: ZipKnownPlaintextPanelProps) {
  const [entries, setEntries] = useState<ZipCryptoEntryRecord[]>([]);
  const [selectedEntryName, setSelectedEntryName] = useState<string>(defaultTarget?.entryName ?? "");
  const [activeTarget, setActiveTarget] = useState<ZipCryptoCrackTarget | null>(defaultTarget);
  const [loadingEntries, setLoadingEntries] = useState(false);

  // Plaintext input state
  const [inputMode, setInputMode] = useState<PlainInputMode>("file");
  const [plainFileName, setPlainFileName] = useState<string>("");
  const [plainBytes, setPlainBytes] = useState<Uint8Array | null>(null);
  const [deflateCandidates, setDeflateCandidates] = useState<Array<{ label: string; bytes: Uint8Array }>>([]);
  const [plainInfo, setPlainInfo] = useState<string | null>(null);
  const [plainError, setPlainError] = useState<string | null>(null);

  const [manualEncoding, setManualEncoding] = useState<ManualEncoding>("hex");
  const [manualText, setManualText] = useState("");
  const [payloadOffset, setPayloadOffset] = useState<number>(0);

  // Run state
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<ZipKpaProgress | null>(null);
  const [result, setResult] = useState<ZipKpaResult | null>(null);
  const [copiedKeys, setCopiedKeys] = useState(false);
  const [decryptState, setDecryptState] = useState<{ status: "idle" | "working" | "done" | "error"; message?: string }>({
    status: "idle",
  });
  const abortRef = useRef<AbortController | null>(null);

  // Load all ZipCrypto entries when archive changes
  useEffect(() => {
    let cancelled = false;
    setResult(null);
    setProgress(null);
    setDecryptState({ status: "idle" });
    setPlainBytes(null);
    setDeflateCandidates([]);
    setPlainFileName("");
    setPlainInfo(null);
    setPlainError(null);

    if (!archiveFile || !defaultTarget) {
      setEntries([]);
      setSelectedEntryName("");
      setActiveTarget(defaultTarget);
      return;
    }

    setLoadingEntries(true);
    void listZipCryptoEntries(archiveFile)
      .then((list) => {
        if (cancelled) return;
        setEntries(list);
        const preferred =
          list.find((e) => e.compressionMethod === 0)?.entryName ??
          list.find((e) => e.entryName === defaultTarget.entryName)?.entryName ??
          list[0]?.entryName ??
          "";
        setSelectedEntryName(preferred);
      })
      .catch(() => {
        if (!cancelled) {
          setEntries([]);
          setSelectedEntryName(defaultTarget.entryName);
          setActiveTarget(defaultTarget);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingEntries(false);
      });

    return () => {
      cancelled = true;
    };
  }, [archiveFile, defaultTarget]);

  // Load full ZipCryptoCrackTarget when selected entry changes
  useEffect(() => {
    let cancelled = false;
    if (!archiveFile || !selectedEntryName) {
      setActiveTarget(defaultTarget);
      return;
    }
    if (defaultTarget && selectedEntryName === defaultTarget.entryName) {
      setActiveTarget(defaultTarget);
      return;
    }
    void loadZipCryptoTargetByName(archiveFile, selectedEntryName).then((loaded) => {
      if (!cancelled && loaded) setActiveTarget(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [archiveFile, selectedEntryName, defaultTarget]);

  // Compute effective plaintext bytes for manual mode
  const manualParsed = useMemo(() => {
    if (inputMode !== "manual") return { bytes: null as Uint8Array | null, error: null as string | null };
    if (!manualText.trim()) return { bytes: null, error: null };
    try {
      const bytes =
        manualEncoding === "hex"
          ? parseHexBytes(manualText)
          : new TextEncoder().encode(manualText);
      return { bytes, error: null };
    } catch (err) {
      return { bytes: null, error: err instanceof Error ? err.message : String(err) };
    }
  }, [inputMode, manualEncoding, manualText]);

  const effectivePlainBytes = inputMode === "manual" ? manualParsed.bytes : plainBytes;
  const effectiveOffset = inputMode === "manual" ? payloadOffset : 0;
  const effectiveError = inputMode === "manual" ? manualParsed.error : plainError;

  const targetPayloadLen = activeTarget ? Math.max(0, activeTarget.encryptedData.length - 12) : 0;
  const effectiveByteCount = effectivePlainBytes
    ? effectivePlainBytes.length + (effectiveOffset === 0 ? 1 : 0)
    : 0;

  const handleSelectRawFile = async (file: File) => {
    setPlainError(null);
    setPlainInfo(null);
    setPlainBytes(null);
    setDeflateCandidates([]);
    setPlainFileName(file.name);
    setResult(null);

    if (!activeTarget) return;
    try {
      const raw = new Uint8Array(await file.arrayBuffer());
      if (activeTarget.compressionMethod === 0) {
        // Store: raw bytes ARE the exact plaintext at offset 12!
        const usable = raw.length > targetPayloadLen ? raw.subarray(0, targetPayloadLen) : raw;
        setPlainBytes(usable);
        setPlainInfo(
          `目标条目为「存储 (Store)」模式，已读取 ${formatNumber(usable.length)} 字节原文件（含 1 字节校验头共 ${formatNumber(usable.length + 1)} 字节连续明文）。`,
        );
      } else {
        // Deflate: try matching compressed stream lengths across common deflate levels
        const candidates = buildDeflatePlaintextCandidates(raw, targetPayloadLen);
        if (candidates.length > 0) {
          setDeflateCandidates(candidates);
          setPlainBytes(candidates[0].bytes);
          setPlainInfo(
            `目标条目为「Deflate 压缩」，已自动匹配 ${candidates.length} 种压缩流（长度恰好 ${formatNumber(targetPayloadLen)} 字节），可直接尝试反推！`,
          );
        } else {
          setPlainError(
            `目标条目是 Deflate 压缩（压缩流 ${formatNumber(targetPayloadLen)} 字节），直接压缩此原文件得到的长度不一致。请改用「上传无密码 ZIP」：用相同的压缩软件把该原文件单独打包成一个不设密码的 .zip 再传入即可 100% 匹配！`,
          );
        }
      }
    } catch (err) {
      setPlainError(`读取原文件失败：${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleSelectPlainZip = async (file: File) => {
    setPlainError(null);
    setPlainInfo(null);
    setPlainBytes(null);
    setDeflateCandidates([]);
    setPlainFileName(file.name);
    setResult(null);

    if (!activeTarget) return;
    try {
      const extracted = await readUnencryptedZipRawEntry(file, activeTarget.entryName);
      if (!extracted) {
        setPlainError("这个 ZIP 里没有找到未加密的文件条目，请确认上传的是「无密码」ZIP。");
        return;
      }
      if (extracted.compressionMethod !== activeTarget.compressionMethod) {
        setPlainError(
          `压缩方式不一致：目标条目是 ${activeTarget.compressionMethod === 0 ? "Store" : "Deflate"}，但无密码 ZIP 里的「${extracted.entryName}」是 ${extracted.compressionMethod === 0 ? "Store" : "Deflate"}。`,
        );
        return;
      }
      const usable =
        extracted.rawStream.length > targetPayloadLen
          ? extracted.rawStream.subarray(0, targetPayloadLen)
          : extracted.rawStream;
      setPlainBytes(usable);
      setPlainInfo(
        `已从无密码 ZIP 提取「${extracted.entryName}」的原始压缩流，共 ${formatNumber(usable.length)} 字节（含校验头共 ${formatNumber(usable.length + 1)} 字节）。`,
      );
    } catch (err) {
      setPlainError(`解析无密码 ZIP 失败：${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleStartAttack = async () => {
    if (!activeTarget || isRunning) return;
    const candidateStreams: Array<{ label: string; bytes: Uint8Array }> =
      inputMode === "file" && deflateCandidates.length > 0
        ? deflateCandidates
        : effectivePlainBytes
          ? [{ label: "当前明文", bytes: effectivePlainBytes }]
          : [];

    if (candidateStreams.length === 0) return;

    setIsRunning(true);
    setResult(null);
    setProgress(null);
    setDecryptState({ status: "idle" });
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let lastOutcome: ZipKpaResult | null = null;
      for (const stream of candidateStreams) {
        if (controller.signal.aborted) break;
        const outcome = await runZipKnownPlaintextAttack({
          target: activeTarget,
          plaintext: stream.bytes,
          payloadOffset: effectiveOffset,
          signal: controller.signal,
          onProgress: (p) => setProgress(p),
        });
        lastOutcome = outcome;
        if (outcome.status === "found" || outcome.status === "cancelled" || outcome.status === "error") {
          break;
        }
      }
      setResult(lastOutcome);
      if (lastOutcome?.status === "found" && lastOutcome.keysHex) {
        onKeysRecovered?.(lastOutcome.keysHex);
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
    }
  };

  const handleDirectDecryptZip = async () => {
    if (!archiveFile || !result?.keys) return;
    setDecryptState({ status: "working" });
    try {
      const unlocked = await decryptZipArchiveWithKeys({
        zipBlob: archiveFile,
        keys: result.keys,
        archiveName: archiveFile.name,
      });
      triggerBlobDownload(unlocked.blob, unlocked.downloadName);
      setDecryptState({
        status: "done",
        message: `已使用内部密钥直接解密并开始下载「${unlocked.downloadName}」（共 ${unlocked.fileCount} 个文件），无需原密码！`,
      });
    } catch (err) {
      setDecryptState({
        status: "error",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const copyKeysHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedKeys(true);
      window.setTimeout(() => setCopiedKeys(false), 1800);
    } catch {
      setCopiedKeys(false);
    }
  };

  const busy = Boolean(disabled) || isRunning;
  const canStart =
    Boolean(activeTarget) &&
    !busy &&
    !effectiveError &&
    effectivePlainBytes !== null &&
    effectiveByteCount >= ZIP_KPA_MIN_PLAINTEXT_BYTES &&
    effectiveOffset + effectivePlainBytes.length <= targetPayloadLen;

  const strengthHint = useMemo(() => {
    if (!effectivePlainBytes || effectiveByteCount === 0) return null;
    if (effectiveByteCount < ZIP_KPA_MIN_PLAINTEXT_BYTES) {
      return {
        tone: "error" as const,
        text: `连续明文不足（当前 ${effectiveByteCount} 字节，至少需要 ${ZIP_KPA_MIN_PLAINTEXT_BYTES} 字节）。`,
      };
    }
    if (effectiveByteCount < 48) {
      return {
        tone: "warn" as const,
        text: `已满足最低 ${effectiveByteCount} 字节要求；候选空间仍较大，建议桌面端多线程运行（或提供更多明文字节可提速数十倍）。`,
      };
    }
    if (effectiveByteCount < 500) {
      return {
        tone: "info" as const,
        text: `已提供 ${formatNumber(effectiveByteCount)} 字节连续明文，候选空间将大幅压缩，通常数秒内完成反推。`,
      };
    }
    return {
      tone: "info" as const,
      text: `超长明文（${formatNumber(effectiveByteCount)} 字节），候选空间极小，通常 1～3 秒内秒级还原内部密钥！`,
    };
  }, [effectivePlainBytes, effectiveByteCount]);

  if (!archiveFile || !defaultTarget) {
    return (
      <div className="notice" role="status">
        <strong>仅适用于传统加密的 ZIP（ZipCrypto）压缩包</strong>
        <p>
          当前未载入 ZipCrypto 加密的 ZIP 文件。WinZip AES、7z、RAR5 均不受已知明文攻击影响；拖入传统加密的 .zip 文件后即可在此使用（类似 bkcrack）。
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <p className="mode-lead" style={{ margin: 0 }}>
        针对传统 ZIP（ZipCrypto），只要你手头有压缩包里<strong>任意一个文件的未加密原文件</strong>（或至少 <strong>12 字节</strong>连续明文），就能<strong>完全无视密码长度与复杂度</strong>，直接数学反推出内部密钥并一键解开整个 ZIP。
      </p>

      {/* Step 1: Select entry inside the ZIP */}
      <div className="subcard">
        <div className="field-row">
          <label htmlFor="kpa-entry-select">
            第 1 步：选择你有原文件/已知明文的压缩包条目
            {loadingEntries ? "（读取中…）" : ""}
          </label>
          <select
            id="kpa-entry-select"
            className="input"
            disabled={busy || entries.length === 0}
            value={selectedEntryName}
            onChange={(e) => {
              setSelectedEntryName(e.target.value);
              setPlainBytes(null);
              setDeflateCandidates([]);
              setPlainInfo(null);
              setPlainError(null);
              setResult(null);
            }}
          >
            {entries.map((entry) => (
              <option key={entry.entryName} value={entry.entryName}>
                {entry.entryName} · {entry.compressionMethod === 0 ? "存储 Store（推荐）" : "压缩 Deflate"} · 原始 {formatBytes(entry.uncompressedSize)}
              </option>
            ))}
          </select>
        </div>
        {activeTarget && (
          <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--muted)" }}>
            压缩流长度 {formatNumber(targetPayloadLen)} 字节 · 校验字节 <code>0x{activeTarget.checkByte.toString(16).padStart(2, "0")}</code>（从偏移 0 开始时会自动拼入，省 1 字节明文）
          </p>
        )}
      </div>

      {/* Step 2: Provide known plaintext */}
      <div className="subcard">
        <strong style={{ fontSize: 13.5, display: "block", marginBottom: 10 }}>
          第 2 步：提供已知明文
        </strong>

        <div className="segmented-control" role="group" aria-label="明文来源" style={{ marginBottom: 12 }}>
          <button
            type="button"
            className={inputMode === "file" ? "active" : ""}
            disabled={busy}
            onClick={() => setInputMode("file")}
          >
            上传原文件
          </button>
          <button
            type="button"
            className={inputMode === "plain-zip" ? "active" : ""}
            disabled={busy}
            onClick={() => setInputMode("plain-zip")}
          >
            上传无密码 ZIP（Deflate 推荐）
          </button>
          <button
            type="button"
            className={inputMode === "manual" ? "active" : ""}
            disabled={busy}
            onClick={() => setInputMode("manual")}
          >
            手动输入文本 / Hex
          </button>
        </div>

        {inputMode === "file" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <label className="btn" style={{ cursor: busy ? "not-allowed" : "pointer" }}>
                选择对应的未加密原文件…
                <input
                  hidden
                  type="file"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleSelectRawFile(f);
                    e.target.value = "";
                  }}
                />
              </label>
              {plainFileName && <span className="pill mono">{plainFileName}</span>}
            </div>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>
              如果该条目是未压缩（Store），上传原文件直接可用；若是 Deflate 压缩，会自动尝试标准压缩流，或改用中间「上传无密码 ZIP」。
            </span>
          </div>
        )}

        {inputMode === "plain-zip" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <label className="btn" style={{ cursor: busy ? "not-allowed" : "pointer" }}>
                选择包含该文件的无密码 .zip…
                <input
                  hidden
                  type="file"
                  accept=".zip"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleSelectPlainZip(f);
                    e.target.value = "";
                  }}
                />
              </label>
              {plainFileName && <span className="pill mono">{plainFileName}</span>}
            </div>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>
              把你手头的原文件用相同的压缩软件（不设密码）压缩成一个 .zip 拖进来，软件会自动读取完全一致的原始 Deflate 压缩流。
            </span>
          </div>
        )}

        {inputMode === "manual" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
              <div className="segmented-control" role="group" aria-label="输入编码">
                <button
                  type="button"
                  className={manualEncoding === "hex" ? "active" : ""}
                  disabled={busy}
                  onClick={() => setManualEncoding("hex")}
                >
                  十六进制 (Hex)
                </button>
                <button
                  type="button"
                  className={manualEncoding === "utf8" ? "active" : ""}
                  disabled={busy}
                  onClick={() => setManualEncoding("utf8")}
                >
                  纯文本 (UTF-8)
                </button>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
                <span>偏移量(字节)</span>
                <input
                  type="number"
                  className="input mono"
                  style={{ width: 90 }}
                  min={0}
                  max={Math.max(0, targetPayloadLen - 1)}
                  disabled={busy}
                  value={payloadOffset}
                  onChange={(e) => setPayloadOffset(Math.max(0, Number.parseInt(e.target.value, 10) || 0))}
                />
              </label>
            </div>

            {manualEncoding === "hex" && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {KNOWN_FILE_HEADER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="btn btn-sm"
                    disabled={busy}
                    title={preset.note}
                    onClick={() => {
                      setManualText(preset.hex);
                      setPayloadOffset(0);
                    }}
                  >
                    填入 {preset.label.split("（")[0]}
                  </button>
                ))}
              </div>
            )}

            <textarea
              className="input mono"
              rows={3}
              disabled={busy}
              placeholder={
                manualEncoding === "hex"
                  ? "例如：89 50 4E 47 0D 0A 1A 0A 00 00 00 0D 49 48 44 52"
                  : "输入连续至少 11 个字符的已知文件开头文本…"
              }
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
            />
          </div>
        )}

        {plainInfo && inputMode !== "manual" && (
          <p style={{ margin: "10px 0 0", fontSize: 12.5, color: "var(--muted)" }}>{plainInfo}</p>
        )}

        {effectiveError && (
          <div className="notice error-notice" style={{ marginTop: 10 }} role="alert">
            <p style={{ margin: 0 }}>{effectiveError}</p>
          </div>
        )}

        {!effectiveError && strengthHint && (
          <div
            className={`notice ${strengthHint.tone === "error" ? "error-notice" : strengthHint.tone === "warn" ? "warning-notice" : ""}`}
            style={{ marginTop: 10 }}
            role="status"
          >
            <p style={{ margin: 0 }}>{strengthHint.text}</p>
          </div>
        )}
      </div>

      {/* Action / Progress / Result */}
      <div className="subcard">
        {isRunning && progress ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="runner-bar">
              <div>
                <strong>
                  {progress.phase === "z-reduce"
                    ? "阶段 1/2：正在利用已知明文缩小候选空间…"
                    : "阶段 2/2：正在反推内部密钥 (key0, key1, key2)…"}
                </strong>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                  {progress.phase === "z-reduce"
                    ? `步骤 ${formatNumber(progress.done)} / ${formatNumber(progress.total)} · 当前剩余候选 ${formatNumber(progress.zCandidatesRemaining)}`
                    : `已排查 ${formatNumber(progress.done)} / ${formatNumber(progress.total)} 个 Z 候选`}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => abortRef.current?.abort()}
              >
                停止
              </button>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${progress.total > 0 ? Math.min(100, (progress.done / progress.total) * 100) : 0}%`,
                }}
              />
            </div>
            <div className="simple-telemetry-row">
              <span>已耗时：<strong>{formatDuration(progress.elapsedMs)}</strong></span>
              <span>预计剩余：<strong>{formatEta(progress.etaSeconds)}</strong></span>
            </div>
          </div>
        ) : (
          <div className="runner-bar">
            <div>
              <strong style={{ fontSize: 13.5 }}>
                {canStart ? "已知明文已就绪，可以开始反推内部密钥" : "请先选择条目并提供至少 12 字节连续已知明文"}
              </strong>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--muted)" }}>
                桌面端自动启用多线程 Rust 原生加速；反推成功后无需密码即可直接解密整个 ZIP。
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canStart}
              onClick={() => void handleStartAttack()}
            >
              🔑 开始已知明文反推
            </button>
          </div>
        )}
      </div>

      {result && !isRunning && (
        <div
          className={`card ${result.status === "found" ? "result-found" : ""}`}
          role="status"
          style={{ marginTop: 0 }}
        >
          {result.status === "found" && result.keysHex ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="simple-found-badge">内部密钥反推成功</div>
              <div className="password-showcase">
                <div>
                  <span style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>
                    ZipCrypto 内部密钥（key0 key1 key2）
                  </span>
                  <div className="password-value mono">{result.keysHex}</div>
                </div>
                <div className="simple-found-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    disabled={decryptState.status === "working"}
                    onClick={() => void handleDirectDecryptZip()}
                  >
                    {decryptState.status === "working" ? "正在解密…" : "🔓 一键直接解密整个 ZIP"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-lg"
                    onClick={() => void copyKeysHex(result.keysHex!)}
                  >
                    {copiedKeys ? "已复制 ✓" : "复制密钥"}
                  </button>
                </div>
              </div>

              {decryptState.message && (
                <div
                  className={`notice ${decryptState.status === "error" ? "error-notice" : ""}`}
                  style={{ margin: 0 }}
                >
                  <p style={{ margin: 0 }}>{decryptState.message}</p>
                </div>
              )}

              <p className="simple-found-meta" style={{ margin: 0 }}>
                耗时 {formatDuration(result.elapsedMs)} · 引擎：{result.engine === "rust-native" ? "Rust 多线程原生" : "本地 Worker"} · 排查 {formatNumber(result.zCandidatesChecked)} / {formatNumber(result.zCandidatesTotal)} 个候选
              </p>
            </div>
          ) : result.status === "not_found" ? (
            <div className="notice warning-notice" style={{ margin: 0 }}>
              <strong>未找到匹配密钥</strong>
              <p>
                已排查全部 {formatNumber(result.zCandidatesTotal)} 个候选（耗时 {formatDuration(result.elapsedMs)}）。这通常说明提供的明文字节或偏移量与压缩包内部加密流不完全一致（若为 Deflate 压缩，请使用「上传无密码 ZIP」确保压缩流完全相同）。
              </p>
            </div>
          ) : result.status === "cancelled" ? (
            <div className="notice" style={{ margin: 0 }}>
              <strong>已停止已知明文攻击</strong>
            </div>
          ) : (
            <div className="notice error-notice" style={{ margin: 0 }}>
              <strong>运行出错</strong>
              <p>{result.errorMessage}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
