import { useState } from "react";
import type {
  AttackMode,
  CrackCheckpoint,
  CrackProgress,
  CrackResult,
  CrackStatus,
  EngineKind,
  HashcatDeviceMode,
  HashTestedRecord,
  UiAttackTab,
} from "../../core/types.ts";
import { formatHumanSpeed, isExcessiveEta } from "../../core/crack/autoPipeline.ts";
import { formatDuration, formatEta, formatNumber, formatSpeed } from "../format.ts";

interface CrackRunnerProps {
  status: CrackStatus;
  canStart: boolean;
  disabledReason?: string;
  candidateCount: number;
  candidateCountLabel?: string;
  attackMode?: AttackMode;
  uiTab?: UiAttackTab;
  engineKind?: EngineKind;
  deviceMode?: HashcatDeviceMode;
  gpuSummary?: string | null;
  engineFallbackReason?: string | null;
  progress: CrackProgress | null;
  result: CrackResult | null;
  savePlaintextPassword: boolean;
  /** Interrupted checkpoint for the current hash + mode + config */
  activeCheckpoint?: CrackCheckpoint | null;
  /** Previously exhausted runs remembered for this same hash */
  testedRecords?: HashTestedRecord[];
  /** Friendly notice when brute-force auto-skips previously exhausted shorter lengths */
  autoSkipNotice?: string | null;
  extractState?: { status: "idle" | "extracting" | "done" | "error"; message?: string };
  onOneClickExtract?: () => void;
  onStart: () => void;
  onResumeCheckpoint?: () => void;
  onClearHashMemory?: () => void;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onOpenSettings?: () => void;
}

const TAB_LABELS: Record<UiAttackTab, string> = {
  bruteforce: "暴力破解",
  dictionary: "字典破解",
  smart: "智能联想",
  mask: "按格式猜测",
  special: "特殊加速",
};

const MODE_LABELS: Record<AttackMode, string> = {
  dictionary: "字典破解",
  mask: "按格式猜测",
  bruteforce: "暴力破解",
  rules: "字典智能变形",
};

function engineBadgeText(engineKind: EngineKind, gpuSummary?: string | null): string {
  if (engineKind === "remote-hashcat") {
    return gpuSummary ? `远程 GPU · ${gpuSummary}` : "远程 Linux GPU";
  }
  if (engineKind === "tauri-hashcat") {
    return gpuSummary ? `本机 GPU · ${gpuSummary}` : "本机 Hashcat";
  }
  return "本地离线 CPU";
}

export function CrackRunner({
  status,
  canStart,
  disabledReason,
  candidateCount,
  candidateCountLabel,
  attackMode = "bruteforce",
  uiTab,
  engineKind = "browser",
  gpuSummary = null,
  engineFallbackReason = null,
  progress,
  result,
  savePlaintextPassword,
  activeCheckpoint = null,
  testedRecords = [],
  autoSkipNotice = null,
  extractState,
  onOneClickExtract,
  onStart,
  onResumeCheckpoint,
  onClearHashMemory,
  onPause,
  onResume,
  onCancel,
  onOpenSettings,
}: CrackRunnerProps) {
  const [copied, setCopied] = useState(false);

  const isRunning = status === "running";
  const isPaused = status === "paused";
  const isActive = isRunning || isPaused;

  const percent =
    progress && progress.total > 0
      ? Math.min(100, (progress.tried / progress.total) * 100)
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

  const displayTotal = candidateCountLabel ?? formatNumber(candidateCount);
  const modeDisplay = uiTab ? TAB_LABELS[uiTab] : MODE_LABELS[attackMode];
  const checkpointPercent =
    activeCheckpoint && activeCheckpoint.total > 0
      ? Math.min(99.9, (activeCheckpoint.tried / activeCheckpoint.total) * 100)
      : 0;

  return (
    <section
      className={`card${
        status === "found"
          ? " result-found"
          : status === "exhausted"
            ? " result-exhausted"
            : ""
      }`}
      aria-labelledby="runner-title"
      aria-live="polite"
    >
      <div className="section-header">
        <div className="section-step">
          <h3 id="runner-title" style={{ marginBottom: 0 }}>
            运行与结果
          </h3>
          <span className="pill tone-muted">{modeDisplay}</span>
          <span className={`pill ${engineKind === "browser" ? "tone-muted" : "tone-brand"}`}>
            {engineBadgeText(engineKind, gpuSummary)}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {isRunning && <span className="pill tone-brand">运行中…</span>}
          {isPaused && <span className="pill tone-warning">已暂停</span>}
          {status === "found" && <span className="pill tone-success">已找回密码</span>}
          {status === "exhausted" && <span className="pill tone-warning">本轮未命中</span>}
          {status === "cancelled" && <span className="pill tone-muted">已停止（进度已存）</span>}
          {!isActive && onOpenSettings && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenSettings}>
              算力设置
            </button>
          )}
        </div>
      </div>

      {!isActive && activeCheckpoint && canStart && (
        <div className="resume-banner" role="status">
          <div className="resume-banner-text">
            <strong>检测到上次中断的进度（{checkpointPercent.toFixed(1)}%）</strong>
            <span>
              已尝试 {formatNumber(activeCheckpoint.tried)} /{" "}
              {activeCheckpoint.totalLabel ?? formatNumber(activeCheckpoint.total)} 条，续跑将直接跳过已测组合。
            </span>
          </div>
          <div className="resume-banner-actions">
            {onResumeCheckpoint && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={onResumeCheckpoint}
              >
                继续上次进度
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={onStart}>
              从头重新跑
            </button>
          </div>
        </div>
      )}

      {!isActive && autoSkipNotice && (
        <div className="notice" role="status" style={{ marginBottom: 12 }}>
          <strong>已自动跳过该压缩包曾跑完的范围</strong>
          <p>{autoSkipNotice}</p>
        </div>
      )}

      {!isActive && !activeCheckpoint && (
        <div className="runner-bar">
          <div>
            <p style={{ marginBottom: 0 }}>
              {canStart
                ? `已就绪：将尝试共 ${displayTotal} 条候选密码。`
                : disabledReason ?? "请先配置找回方式。"}
            </p>
            {engineFallbackReason && (
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--muted)" }}>
                {engineFallbackReason}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            disabled={!canStart}
            onClick={onStart}
          >
            {status === "idle" ? "开始找回密码" : "重新开始"}
          </button>
        </div>
      )}

      {!isActive && testedRecords.length > 0 && (
        <div className="tested-memory-bar">
          <div className="tested-memory-head">
            <span>同一个压缩包已记住的排查记录：</span>
            {onClearHashMemory && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClearHashMemory}>
                清空记忆
              </button>
            )}
          </div>
          <div className="tested-memory-chips">
            {testedRecords.slice(0, 6).map((rec) => (
              <span key={rec.id} className={`tested-chip${rec.status === "found" ? " is-found" : ""}`}>
                {rec.status === "found" ? "✓ 已找回：" : "✓ 已排查："}
                {rec.summary}
              </span>
            ))}
          </div>
        </div>
      )}

      {isActive && progress && (
        <div>
          <div className="runner-bar">
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <strong className="mono">{percent.toFixed(1)}%</strong>
              {progress.deviceSummary && (
                <span className="gpu-device-chip">{progress.deviceSummary}</span>
              )}
              {progress.currentCandidate !== undefined && (
                <span className="candidate-live-pill">
                  <span>正在试</span>
                  <code>{progress.currentCandidate || "(空密码)"}</code>
                </span>
              )}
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
                停止并存进度
              </button>
            </div>
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-label="密码恢复进度"
            aria-valuenow={Math.round(percent)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`progress-fill${isPaused ? " paused" : ""}`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span>当前速度</span>
              <strong>{isPaused ? formatSpeed(0) : formatHumanSpeed(progress.speed)}</strong>
            </div>
            <div className="telemetry-cell">
              <span>已尝试 / 总数</span>
              <strong>
                {formatNumber(progress.tried)} / {progress.totalLabel ?? formatNumber(progress.total)}
              </strong>
            </div>
            <div className="telemetry-cell">
              <span>已耗时</span>
              <strong>{formatDuration(progress.elapsedMs)}</strong>
            </div>
            <div className="telemetry-cell">
              <span>预计剩余</span>
              <strong>{isPaused ? "已暂停" : formatEta(progress.etaSeconds)}</strong>
            </div>
          </div>

          {isRunning && isExcessiveEta(progress.etaSeconds) && (
            <div className="notice warning-notice" style={{ marginTop: 12 }} role="status">
              <strong>当前组合过多（预计超过 30 天），硬猜很难跑完</strong>
              <p>建议先停止保存进度，切换「智能联想」补充记忆片段或缩小范围，通常可提速数千倍。</p>
            </div>
          )}
        </div>
      )}

      {status === "found" && result?.password !== undefined && (
        <div style={{ marginTop: 14 }}>
          <div className="password-showcase">
            <div>
              <span style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>
                找回的明文密码
              </span>
              <div className="password-value">{result.password === "" ? "(空密码)" : result.password}</div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {onOneClickExtract && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={extractState?.status === "extracting"}
                  onClick={onOneClickExtract}
                >
                  {extractState?.status === "extracting" ? "正在解压…" : "一键解压"}
                </button>
              )}
              <button
                type="button"
                className={onOneClickExtract ? "btn" : "btn btn-primary"}
                onClick={() => void copyPassword(result.password!)}
              >
                {copied ? "已复制到剪贴板" : "复制密码"}
              </button>
            </div>
          </div>

          {extractState?.message && (
            <div
              className={`notice ${extractState.status === "error" ? "warning-notice" : ""}`}
              style={{ marginTop: 10 }}
              role="status"
            >
              <p style={{ margin: 0 }}>{extractState.message}</p>
            </div>
          )}

          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span>本次耗时</span>
              <strong>{formatDuration(result.elapsedMs)}</strong>
            </div>
            <div className="telemetry-cell">
              <span>尝试次数</span>
              <strong>{formatNumber(result.tried)}</strong>
            </div>
            <div className="telemetry-cell">
              <span>平均速度</span>
              <strong>{formatSpeed(result.avgSpeed)}</strong>
            </div>
            <div className="telemetry-cell">
              <span>历史记录</span>
              <strong>{savePlaintextPassword ? "已保存明文" : "未保存明文"}</strong>
            </div>
          </div>
        </div>
      )}

      {status === "exhausted" && result && (
        <div style={{ marginTop: 14 }}>
          <p style={{ marginBottom: 0 }}>
            <strong>这轮未找到密码（已记住本次排查范围，不会重复跑）。</strong>
            共尝试 {formatNumber(result.tried)} 条（耗时 {formatDuration(result.elapsedMs)}）。可以换上方其他模式继续试。
          </p>
        </div>
      )}

      {status === "error" && result?.errorMessage && (
        <div className="notice error-notice" role="alert" style={{ marginTop: 14 }}>
          <strong>运行中断</strong>
          <p>{result.errorMessage}</p>
        </div>
      )}
    </section>
  );
}
