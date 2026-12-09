import { useState } from "react";
import type {
  AttackMode,
  CrackProgress,
  CrackResult,
  CrackStatus,
  EngineKind,
  HashcatDeviceMode,
} from "../../core/types.ts";
import { formatDuration, formatEta, formatNumber, formatSpeed } from "../format.ts";

interface CrackRunnerProps {
  status: CrackStatus;
  canStart: boolean;
  disabledReason?: string;
  candidateCount: number;
  candidateCountLabel?: string;
  attackMode?: AttackMode;
  engineKind?: EngineKind;
  deviceMode?: HashcatDeviceMode;
  gpuSummary?: string | null;
  engineFallbackReason?: string | null;
  progress: CrackProgress | null;
  result: CrackResult | null;
  savePlaintextPassword: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onOpenSettings?: () => void;
}

const MODE_LABELS: Record<AttackMode, string> = {
  dictionary: "字典攻击",
  mask: "掩码攻击",
  bruteforce: "暴力枚举",
  rules: "规则攻击",
};

const DEVICE_MODE_LABELS: Record<HashcatDeviceMode, string> = {
  gpu: "GPU 模式 (-D 2)",
  auto: "自动（优先 GPU）",
  cpu: "CPU 模式 (-D 1)",
};

function engineBadgeText(engineKind: EngineKind, gpuSummary?: string | null): string {
  if (engineKind === "remote-hashcat") {
    return gpuSummary ? `远程 Linux GPU · ${gpuSummary}` : "远程 Linux GPU 引擎";
  }
  if (engineKind === "tauri-hashcat") {
    return gpuSummary ? `本机 GPU · ${gpuSummary}` : "Hashcat 桌面引擎";
  }
  return "浏览器 Worker 引擎";
}

export function CrackRunner({
  status,
  canStart,
  disabledReason,
  candidateCount,
  candidateCountLabel,
  attackMode = "dictionary",
  engineKind = "browser",
  deviceMode = "gpu",
  gpuSummary = null,
  engineFallbackReason = null,
  progress,
  result,
  savePlaintextPassword,
  onStart,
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
  const runLocationLabel =
    engineKind === "remote-hashcat"
      ? `远端自建 Linux GPU（${DEVICE_MODE_LABELS[deviceMode]}）`
      : engineKind === "tauri-hashcat"
        ? `本机 Hashcat（${DEVICE_MODE_LABELS[deviceMode]}）`
        : "本地浏览器";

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
          <span className="step-dot">4</span>
          <h3 id="runner-title" style={{ marginBottom: 0 }}>
            开始与进度
          </h3>
          <span className="pill tone-muted">{MODE_LABELS[attackMode]}</span>
          <span className={`pill ${engineKind === "browser" ? "tone-muted" : "tone-brand"}`}>
            {engineBadgeText(engineKind, gpuSummary)}
          </span>
        </div>
        {isRunning && <span className="pill tone-brand">碰撞进行中…</span>}
        {isPaused && <span className="pill tone-warning">已暂停</span>}
        {status === "found" && <span className="pill tone-success">密码已找回</span>}
        {status === "exhausted" && <span className="pill tone-warning">候选空间已耗尽</span>}
        {status === "cancelled" && <span className="pill tone-muted">已取消</span>}
      </div>

      {!isActive && (
        <>
          <div className="runner-bar">
            <div>
              <p style={{ marginBottom: 0 }}>
                {canStart
                  ? `已就绪：将以「${MODE_LABELS[attackMode]}」在${runLocationLabel}尝试共 ${displayTotal} 条候选。`
                  : disabledReason ?? "请先选择有效的加密压缩包并配置候选空间。"}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={!canStart}
              onClick={onStart}
            >
              {status === "idle" ? "开始碰撞" : "重新开始碰撞"}
            </button>
          </div>

          <div className="runner-subbar">
            <span>
              {engineKind === "remote-hashcat"
                ? "隐私边界：仅向你自建的远程 Linux GPU 节点发送提取后的哈希与攻击参数，原压缩包不离开本地。"
                : engineFallbackReason
                  ? engineFallbackReason
                  : engineKind === "tauri-hashcat"
                    ? `默认 GPU 模式已配置（${DEVICE_MODE_LABELS[deviceMode]}），可直接使用本机显卡加速。`
                    : "当前使用浏览器离线引擎；可在设置中连接自建 Linux GPU（SSH）或在 Windows 桌面版启用本机 GPU 加速。"}
            </span>
            {onOpenSettings && (
              <button type="button" className="btn btn-sm" onClick={onOpenSettings}>
                GPU / 远程节点设置
              </button>
            )}
          </div>
        </>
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
                  <span>当前尝试</span>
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
                取消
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
              <strong>{formatSpeed(progress.speed)}</strong>
            </div>
            <div className="telemetry-cell">
              <span>已尝试 / 总候选</span>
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
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void copyPassword(result.password!)}
            >
              {copied ? "已复制到剪贴板" : "复制密码"}
            </button>
          </div>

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
          <p style={{ marginBottom: 10 }}>
            <strong>未在当前候选空间中找到密码。</strong>
            共尝试 {formatNumber(result.tried)} 条候选（耗时 {formatDuration(result.elapsedMs)}，平均{" "}
            {formatSpeed(result.avgSpeed)}）。你可以直接切换上方攻击模式（如规则变换或掩码）或补充词表后重新运行。
          </p>
        </div>
      )}

      {status === "error" && result?.errorMessage && (
        <div className="notice error-notice" role="alert" style={{ marginTop: 14 }}>
          <strong>碰撞过程中发生错误</strong>
          <p>{result.errorMessage}</p>
        </div>
      )}
    </section>
  );
}
