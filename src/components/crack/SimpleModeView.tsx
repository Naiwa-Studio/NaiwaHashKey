import { useState } from "react";
import type {
  ArchiveFormat,
  CrackCheckpoint,
  CrackProgress,
  CrackResult,
  CrackStatus,
  EngineKind,
  HashTestedRecord,
  SmartCluesConfig,
} from "../../core/types.ts";
import type { AutoPipelineStage, VisualFormatBlock } from "../../core/crack/autoPipeline.ts";
import { formatHumanSpeed, isExcessiveEta } from "../../core/crack/autoPipeline.ts";
import type { SmartCluesResult } from "../../core/smartClues.ts";
import { formatBytes, formatDuration, formatEta, formatNumber } from "../format.ts";
import { DropZone } from "./DropZone.tsx";
import { BlockBuilder } from "./AttackModes/BlockBuilder.tsx";
import { SmartCluesPanel } from "./AttackModes/SmartCluesPanel.tsx";

export type SimpleChoice = "auto" | "clues" | "format";
export type SimpleLengthHint = "any" | "short" | "medium" | "long";

interface SimpleModeViewProps {
  selectedFile: {
    name: string;
    size: number;
    archiveFormat: ArchiveFormat;
    encryptionLabel: string;
  } | null;
  crackable: boolean;
  unrecoverableReason?: string;
  archiveError: string | null;
  isInspecting: boolean;
  /** True while the automatic 3-second instant probe is running right after drop */
  isInstantProbing: boolean;
  instantProbeSkipped: boolean;
  onSkipInstantProbe: () => void;
  engineKind: EngineKind;
  gpuSummary: string | null;
  choice: SimpleChoice;
  onChoiceChange: (choice: SimpleChoice) => void;
  autoStages: AutoPipelineStage[];
  activeStageIndex: number;
  completedStageIds: Set<string>;
  smartCluesConfig: SmartCluesConfig;
  smartCluesResult: SmartCluesResult;
  lengthHint: SimpleLengthHint;
  onLengthHintChange: (hint: SimpleLengthHint) => void;
  onSmartCluesChange: (next: SmartCluesConfig) => void;
  visualBlocks: VisualFormatBlock[];
  onVisualBlocksChange: (next: VisualFormatBlock[]) => void;
  status: CrackStatus;
  canStart: boolean;
  disabledReason?: string;
  progress: CrackProgress | null;
  result: CrackResult | null;
  activeCheckpoint: CrackCheckpoint | null;
  testedRecords: HashTestedRecord[];
  extractState: { status: "idle" | "extracting" | "done" | "error"; message?: string };
  onSelectFile: (file: File) => void;
  onStart: () => void;
  onResumeCheckpoint: () => void;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onOneClickExtract: () => void;
  onSwitchToProWordlist: () => void;
  onClearHashMemory: () => void;
  /** Optional contextual shortcut for 7z key table / ZipCrypto known-plaintext attack */
  specialShortcut?: {
    kind: "7z-table" | "zip-kpa";
    label: string;
  } | null;
  onOpenSpecialShortcut?: (kind: "7z-table" | "zip-kpa") => void;
}

export function SimpleModeView({
  selectedFile,
  crackable,
  unrecoverableReason,
  archiveError,
  isInspecting,
  isInstantProbing,
  onSkipInstantProbe,
  engineKind,
  gpuSummary,
  choice,
  onChoiceChange,
  autoStages,
  activeStageIndex,
  completedStageIds,
  smartCluesConfig,
  smartCluesResult,
  lengthHint,
  onLengthHintChange,
  onSmartCluesChange,
  visualBlocks,
  onVisualBlocksChange,
  status,
  canStart,
  disabledReason,
  progress,
  result,
  activeCheckpoint,
  testedRecords,
  extractState,
  onSelectFile,
  onStart,
  onResumeCheckpoint,
  onPause,
  onResume,
  onCancel,
  onOneClickExtract,
  onSwitchToProWordlist,
  onClearHashMemory,
  specialShortcut,
  onOpenSpecialShortcut,
}: SimpleModeViewProps) {
  const [copied, setCopied] = useState(false);
  const isRunning = status === "running";
  const isPaused = status === "paused";
  const isActive = isRunning || isPaused;

  const speedLabel =
    engineKind === "remote-hashcat"
      ? `⚡ 已连接远程显卡加速${gpuSummary ? `（${gpuSummary}）` : ""}`
      : engineKind === "tauri-hashcat" && gpuSummary
        ? `⚡ 已开启显卡加速（${gpuSummary}）`
        : engineKind === "tauri-hashcat"
          ? "⚡ 已开启本地高速引擎"
          : "💻 当前使用本地标准模式";

  const percent =
    progress && progress.total > 0
      ? Math.min(100, (progress.tried / progress.total) * 100)
      : 0;

  const checkpointPercent =
    activeCheckpoint && activeCheckpoint.total > 0
      ? Math.min(99.9, (activeCheckpoint.tried / activeCheckpoint.total) * 100)
      : 0;

  async function copyPassword(pwd: string) {
    try {
      await navigator.clipboard.writeText(pwd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const activeStage = choice === "auto" ? autoStages[activeStageIndex] : undefined;
  const showTooSlowWarning = isRunning && isExcessiveEta(progress?.etaSeconds);

  return (
    <div className="simple-mode-stack">
      {/* Step 1: Drop zone or compact selected file bar */}
      {!selectedFile ? (
        <div className="simple-hero-wrap">
          <DropZone
            selectedFile={null}
            isInspecting={isInspecting}
            disabled={false}
            onSelectFile={onSelectFile}
          />
          <p className="simple-hero-note">
            拖进来后软件会先自动 3 秒极速试探常见密码；文件全程留在你电脑上，绝不上传。
          </p>
        </div>
      ) : (
        <section className="simple-file-card">
          <div className="simple-file-row">
            <div className="file-summary-meta">
              <span className="file-chip-icon" aria-hidden="true">
                {selectedFile.archiveFormat.toUpperCase()}
              </span>
              <div className="file-summary-text">
                <strong title={selectedFile.name}>{selectedFile.name}</strong>
                <span>
                  {formatBytes(selectedFile.size)} · {speedLabel}
                </span>
              </div>
            </div>
            {!isActive && !isInstantProbing && (
              <label className="btn btn-sm" style={{ cursor: "pointer" }}>
                更换文件
                <input
                  hidden
                  type="file"
                  accept=".zip,.rar,.7z"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onSelectFile(f);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </div>
        </section>
      )}

      {archiveError && (
        <section className="notice error-notice" role="alert">
          <strong>无法打开这个文件</strong>
          <p>{archiveError}</p>
        </section>
      )}

      {selectedFile && !crackable && (
        <section className="notice warning-notice" role="status">
          <strong>这个压缩包暂时不需要或无法直接找回</strong>
          <p>{unrecoverableReason ?? "未检测到加密条目，可能本来就没有设密码。"}</p>
        </section>
      )}

      {/* Automatic 3-second instant probe banner */}
      {selectedFile && crackable && isInstantProbing && (
        <section className="card simple-probe-card" aria-live="polite">
          <div className="simple-probe-row">
            <div>
              <strong>⚡ 正在 3 秒极速试探常见密码…</strong>
              <p>先顺手试一下文件名、常用解压码与 4 位数字，简单密码直接秒开。</p>
            </div>
            <button type="button" className="btn btn-sm" onClick={onSkipInstantProbe}>
              跳过
            </button>
          </div>
          <div className="progress-track">
            <div className="progress-fill indeterminate" style={{ width: "45%" }} />
          </div>
        </section>
      )}

      {/* Found password celebration + One-click extract */}
      {selectedFile && crackable && status === "found" && result?.password !== undefined && (
        <section className="card result-found simple-found-card" aria-live="polite">
          <div className="simple-found-badge">密码已找回</div>
          <div className="password-showcase">
            <div>
              <span style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>
                压缩包密码
              </span>
              <div className="password-value">
                {result.password === "" ? "(空密码)" : result.password}
              </div>
            </div>
            <div className="simple-found-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                disabled={extractState.status === "extracting"}
                onClick={onOneClickExtract}
              >
                {extractState.status === "extracting"
                  ? "正在解压…"
                  : selectedFile.archiveFormat === "zip"
                    ? "一键解压文件"
                    : "一键解压到原目录"}
              </button>
              <button
                type="button"
                className="btn btn-lg"
                onClick={() => void copyPassword(result.password!)}
              >
                {copied ? "已复制 ✓" : "复制密码"}
              </button>
            </div>
          </div>

          {extractState.message && (
            <div
              className={`notice ${extractState.status === "error" ? "warning-notice" : ""}`}
              style={{ marginTop: 12 }}
              role="status"
            >
              <p style={{ margin: 0 }}>{extractState.message}</p>
            </div>
          )}

          <p className="simple-found-meta">
            耗时 {formatDuration(result.elapsedMs)} · 共尝试 {formatNumber(result.tried)} 次
          </p>
        </section>
      )}

      {/* Step 2: Plain-language choice cards (hidden during 3s probe, active run, or found) */}
      {selectedFile && crackable && !isInstantProbing && !isActive && status !== "found" && (
        <>
          <section className="card simple-choice-card">
            <h3 style={{ marginBottom: 4 }}>关于这个密码，你还记得多少？</h3>
            <p className="mode-lead" style={{ marginBottom: 14 }}>
              选最符合你情况的一项，剩下的交给软件自动安排。
            </p>

            <div className="simple-choice-grid" role="radiogroup" aria-label="密码记忆程度">
              <button
                type="button"
                role="radio"
                aria-checked={choice === "auto"}
                className={`simple-option-card${choice === "auto" ? " active" : ""}`}
                onClick={() => onChoiceChange("auto")}
              >
                <span className="simple-option-emoji" aria-hidden="true">🪄</span>
                <div className="simple-option-body">
                  <strong>完全不记得 / 别人发的包</strong>
                  <span>推荐 · 自动从快到慢 4 阶段接力尝试，不用管参数</span>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={choice === "clues"}
                className={`simple-option-card${choice === "clues" ? " active" : ""}`}
                onClick={() => onChoiceChange("clues")}
              >
                <span className="simple-option-emoji" aria-hidden="true">🧩</span>
                <div className="simple-option-body">
                  <strong>我记得一点线索</strong>
                  <span>自己设过的：填名字拼音、生日、常用词或尾号</span>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={choice === "format"}
                className={`simple-option-card${choice === "format" ? " active" : ""}`}
                onClick={() => onChoiceChange("format")}
              >
                <span className="simple-option-emoji" aria-hidden="true">🔢</span>
                <div className="simple-option-body">
                  <strong>我确定密码格式</strong>
                  <span>比如 6 位数字、8 位生日，或用积木拼出固定开头+数字</span>
                </div>
              </button>
            </div>

            <div className="simple-choice-detail">
              {choice === "auto" && (
                <div className="auto-stages-list">
                  <span className="sub-label">点开始后，软件会按顺序自动接力尝试：</span>
                  {autoStages.map((stage) => {
                    const done = completedStageIds.has(stage.id);
                    return (
                      <div key={stage.id} className={`auto-stage-item${done ? " is-done" : ""}`}>
                        <span className="auto-stage-num">{done ? "✓" : stage.stageNumber}</span>
                        <div className="auto-stage-text">
                          <strong>{stage.title}</strong>
                          <span>{stage.subtitle}</span>
                        </div>
                        <span className="auto-stage-eta">{done ? "已排查" : stage.etaHint}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {choice === "clues" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <SmartCluesPanel
                    config={smartCluesConfig}
                    result={smartCluesResult}
                    onChange={onSmartCluesChange}
                  />
                  <div className="smart-trailing-row">
                    <div>
                      <strong style={{ fontSize: 13 }}>大概长度（可选筛选）</strong>
                      <span style={{ display: "block", fontSize: 12, color: "var(--muted)" }}>
                        记得大概几位的话可以过滤掉无关组合，更快命中
                      </span>
                    </div>
                    <div className="segmented-control" role="group" aria-label="大概长度筛选">
                      {([
                        ["any", "不确定"],
                        ["short", "6位以内"],
                        ["medium", "6–10位"],
                        ["long", "10位以上"],
                      ] as const).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          className={lengthHint === key ? "active" : ""}
                          onClick={() => onLengthHintChange(key)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {choice === "format" && (
                <BlockBuilder
                  blocks={visualBlocks}
                  onChange={onVisualBlocksChange}
                />
              )}
            </div>

            <div className="simple-wordlist-link-row" style={{ gap: 14, flexWrap: "wrap" }}>
              {specialShortcut && onOpenSpecialShortcut && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onOpenSpecialShortcut(specialShortcut.kind)}
                >
                  {specialShortcut.label}
                </button>
              )}
              <button type="button" className="link-btn" onClick={onSwitchToProWordlist}>
                我有自己的 .txt 密码本？点此导入 →
              </button>
            </div>
          </section>

          {/* Action card: Checkpoint resume OR big Start button */}
          <section className="card">
            {activeCheckpoint && canStart ? (
              <div className="resume-banner" style={{ marginBottom: 0 }}>
                <div className="resume-banner-text">
                  <strong>上次跑到 {checkpointPercent.toFixed(1)}% 中断了</strong>
                  <span>已试过 {formatNumber(activeCheckpoint.tried)} 次，点继续直接接着跑，不会重复。</span>
                </div>
                <div className="resume-banner-actions">
                  <button type="button" className="btn btn-primary btn-lg" onClick={onResumeCheckpoint}>
                    继续上次进度
                  </button>
                  <button type="button" className="btn" onClick={onStart}>
                    从头重新跑
                  </button>
                </div>
              </div>
            ) : (
              <div className="runner-bar">
                <div>
                  <strong style={{ fontSize: 14 }}>
                    {canStart
                      ? choice === "auto"
                        ? "准备就绪，将自动按 4 阶段依次尝试"
                        : choice === "clues"
                          ? `已根据你的线索生成 ${formatNumber(smartCluesResult.totalCount)} 条高概率猜测`
                          : "格式已拼好，可以开始尝试"
                      : disabledReason ?? "请先填写上方选项"}
                  </strong>
                  <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--muted)" }}>
                    随时可以暂停或停止，下次拖回同一个文件直接续跑。
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  disabled={!canStart}
                  onClick={onStart}
                >
                  开始找回密码
                </button>
              </div>
            )}

            {status === "exhausted" && result && (
              <div className="notice warning-notice" style={{ marginTop: 12 }} role="status">
                <strong>这一轮没有找到密码（已记住本次排查范围）</strong>
                <p>
                  共尝试 {formatNumber(result.tried)} 次。试试切换到「我记得一点线索」补充几个关键词，或点右上角切到「专业模式」扩大范围。
                </p>
              </div>
            )}

            {status === "error" && result?.errorMessage && (
              <div className="notice error-notice" style={{ marginTop: 12 }} role="alert">
                <strong>运行中断</strong>
                <p>{result.errorMessage}</p>
              </div>
            )}

            {testedRecords.length > 0 && (
              <div className="tested-memory-bar">
                <div className="tested-memory-head">
                  <span>已自动记住这个压缩包排查过的范围：</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={onClearHashMemory}>
                    清空记忆
                  </button>
                </div>
                <div className="tested-memory-chips">
                  {testedRecords.slice(0, 6).map((rec) => (
                    <span key={rec.id} className="tested-chip">
                      ✓ {rec.summary}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* Step 3: Active running progress (human-friendly copy + >30-day gentle warning) */}
      {selectedFile && crackable && isActive && progress && (
        <section className="card" aria-live="polite">
          <div className="runner-bar" style={{ marginBottom: 12 }}>
            <div>
              <strong style={{ fontSize: 15 }}>
                {activeStage
                  ? `正在尝试：第 ${activeStage.stageNumber}/${autoStages.length} 阶段 · ${activeStage.title}`
                  : isPaused
                    ? "已暂停"
                    : "正在全力找回密码…"}
              </strong>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
                <span className="pill tone-brand mono">{percent.toFixed(1)}%</span>
                {progress.currentCandidate !== undefined && (
                  <span className="candidate-live-pill">
                    <span>正在猜</span>
                    <code>{progress.currentCandidate || "(空密码)"}</code>
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {isRunning ? (
                <button type="button" className="btn" onClick={onPause}>
                  暂停
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={onResume}>
                  继续
                </button>
              )}
              <button type="button" className="btn btn-danger" onClick={onCancel}>
                停止并保存进度
              </button>
            </div>
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-label="密码找回进度"
            aria-valuenow={Math.round(percent)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`progress-fill${isPaused ? " paused" : ""}`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="simple-telemetry-row">
            <span>当前速度：<strong>{isPaused ? "已暂停" : formatHumanSpeed(progress.speed)}</strong></span>
            <span>已尝试：<strong>{formatNumber(progress.tried)} 次</strong></span>
            <span>预计剩余：<strong>{isPaused ? "已暂停" : formatEta(progress.etaSeconds)}</strong></span>
          </div>

          {showTooSlowWarning && (
            <div className="notice warning-notice" style={{ marginTop: 14 }} role="status">
              <strong>当前组合太多（预计超过 30 天），硬猜很难跑出来</strong>
              <p>
                建议先停止当前任务，切到「我记得一点线索」补充几个可能的词、生日或大概长度，通常可以提速几千倍。
              </p>
              <button
                type="button"
                className="btn btn-sm"
                style={{ marginTop: 8 }}
                onClick={() => {
                  onCancel();
                  onChoiceChange("clues");
                }}
              >
                停止并去补充线索
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
