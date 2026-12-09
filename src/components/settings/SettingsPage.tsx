import { useState } from "react";
import type {
  AppSettings,
  EngineKind,
  EnginePreference,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  LocalHashcatStatus,
  RemoteWorkerState,
  RemoteWorkerVitals,
  ThemeMode,
} from "../../core/types.ts";
import { APP_VERSION } from "../../core/updateCheck.ts";
import type { UpdateCheckState } from "../../core/updateCheck.ts";
import {
  IconArrowUpRight,
  IconEye,
  IconEyeOff,
  IconMoon,
  IconRefresh,
  IconSun,
} from "../icons/Icons.tsx";
import { PageShell } from "../layout/PageShell.tsx";
import { RemoteVitalsRings } from "./RemoteVitalsRings.tsx";

function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
}

interface SettingsPageProps {
  settings: AppSettings;
  historyCount: number;
  engineKind?: EngineKind;
  localStatus?: LocalHashcatStatus | null;
  remoteState?: RemoteWorkerState;
  remoteVitals?: RemoteWorkerVitals | null;
  updateState?: UpdateCheckState;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearHistory: () => void;
  onTestRemoteConnection?: () => void;
  onRefreshLocalGpu?: () => void;
  onCheckUpdates?: () => void;
}

const MCP_SNIPPET = `{
  "mcpServers": {
    "naiwahashkey": {
      "command": "npm",
      "args": ["run", "mcp", "--silent"],
      "cwd": "<path-to-naiwahashkey>"
    }
  }
}`;

const DEFAULT_REMOTE_STATE: RemoteWorkerState = {
  status: "disconnected",
  normalizedUrl: null,
  health: null,
  errorMessage: null,
  lastCheckedAt: null,
};

function extractPortFromEndpoint(endpoint: string): string {
  const trimmed = endpoint.trim();
  if (/^\d{1,5}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/:(\d{1,5})(?:\/|$)/);
  return match ? match[1] : "8787";
}

export function SettingsPage({
  settings,
  historyCount,
  engineKind = "browser",
  localStatus = null,
  remoteState = DEFAULT_REMOTE_STATE,
  remoteVitals = null,
  updateState = { status: "idle", currentVersion: APP_VERSION },
  onUpdateSettings,
  onClearHistory,
  onTestRemoteConnection,
  onRefreshLocalGpu,
  onCheckUpdates,
}: SettingsPageProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showToken, setShowToken] = useState(false);
  const [sshTarget, setSshTarget] = useState("root@your-gpu-server");
  const [sshPort, setSshPort] = useState("22");

  const forwardPort = extractPortFromEndpoint(settings.remoteWorker.endpoint);
  const cleanSshPort = /^\d{1,5}$/.test(sshPort.trim()) ? sshPort.trim() : "22";
  const cleanSshTarget = sshTarget.trim() || "root@your-gpu-server";
  const cloudStartCmd = `curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port ${forwardPort}`;
  const sshTunnelCmd = `ssh -N -L ${forwardPort}:127.0.0.1:${forwardPort} -p ${cleanSshPort} ${cleanSshTarget}`;

  function setTheme(theme: ThemeMode) {
    onUpdateSettings({ theme });
  }

  function patchCompute(patch: Partial<AppSettings["compute"]>) {
    onUpdateSettings({
      compute: {
        ...settings.compute,
        ...patch,
      },
    });
  }

  function patchRemote(patch: Partial<AppSettings["remoteWorker"]>) {
    onUpdateSettings({
      remoteWorker: {
        ...settings.remoteWorker,
        ...patch,
      },
    });
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    } catch {
      setCopiedKey(null);
    }
  }

  const remoteStatusPill = !settings.remoteWorker.enabled
    ? { label: "未启用", tone: "tone-muted" }
    : remoteState.status === "connected"
      ? {
          label:
            remoteState.health?.latencyMs !== undefined
              ? `已连接 · ${remoteState.health.latencyMs}ms`
              : "已连接",
          tone: "tone-success",
        }
      : remoteState.status === "connecting"
        ? { label: "连接中…", tone: "tone-brand" }
        : remoteState.status === "error"
          ? { label: "连接失败", tone: "tone-danger" }
          : { label: "待连接", tone: "tone-warning" };

  return (
    <PageShell id="settings-title" title="设置" narrow>
      <section className="content-card">
        <div className="section-header" style={{ marginBottom: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h3 style={{ marginBottom: 0 }}>远程 Linux GPU 节点</h3>
            <span className={`pill ${remoteStatusPill.tone}`}>{remoteStatusPill.label}</span>
          </div>
          <button
            type="button"
            role="switch"
            className="toggle-switch"
            aria-checked={settings.remoteWorker.enabled}
            aria-label="启用远程 Linux GPU 节点"
            onClick={() => patchRemote({ enabled: !settings.remoteWorker.enabled })}
          >
            <span className="toggle-thumb" />
          </button>
        </div>
        <p style={{ marginBottom: 0, fontSize: 13 }}>
          在云端 GPU 机器启动算力端并做 SSH 端口转发，本地填端口和 Token 即可连接；仅发送哈希字符串，原文件留在本地。
        </p>

        <div className="remote-form-grid">
          <div className="form-field">
            <label htmlFor="remote-endpoint">本地转发端口 / 地址</label>
            <input
              id="remote-endpoint"
              type="text"
              className="text-input mono"
              value={settings.remoteWorker.endpoint}
              placeholder="127.0.0.1:8787 或 8787"
              onChange={(event) => patchRemote({ endpoint: event.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="remote-token">访问权限密钥（Token）</label>
            <div className="token-input-row">
              <input
                id="remote-token"
                type={showToken ? "text" : "password"}
                className="text-input mono"
                value={settings.remoteWorker.token}
                placeholder="粘贴云端输出的 nwk_... 密钥"
                autoComplete="off"
                onChange={(event) => patchRemote({ token: event.target.value })}
              />
              <button
                type="button"
                className="btn btn-sm btn-icon"
                aria-label={showToken ? "隐藏密钥" : "显示密钥"}
                title={showToken ? "隐藏密钥" : "显示密钥"}
                onClick={() => setShowToken((prev) => !prev)}
              >
                {showToken ? <IconEyeOff size={14} /> : <IconEye size={14} />}
              </button>
              {settings.remoteWorker.token && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => patchRemote({ token: "" })}
                >
                  清空
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="remote-options-row">
          <div className="inline-checks">
            <label className="inline-check">
              <input
                type="checkbox"
                checked={settings.remoteWorker.autoConnect}
                onChange={(event) => patchRemote({ autoConnect: event.target.checked })}
              />
              <span>启动自动连接</span>
            </label>
            <label className="inline-check">
              <input
                type="checkbox"
                checked={settings.remoteWorker.rememberToken}
                onChange={(event) => patchRemote({ rememberToken: event.target.checked })}
              />
              <span>本地记住密钥</span>
            </label>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={remoteState.status === "connecting"}
            onClick={() => {
              if (!settings.remoteWorker.enabled) patchRemote({ enabled: true });
              onTestRemoteConnection?.();
            }}
          >
            {remoteState.status === "connecting" ? "连接中…" : "连接测试"}
          </button>
        </div>

        {remoteState.status === "connected" && remoteState.health && (
          <div className="remote-status-box">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 13 }}>
                已连接：{remoteState.normalizedUrl ?? settings.remoteWorker.endpoint}
              </strong>
              <span className={`pill ${remoteState.health.hashcatAvailable ? (remoteState.health.gpuAvailable ? "tone-success" : "tone-warning") : "tone-danger"}`}>
                {!remoteState.health.hashcatAvailable
                  ? "缺少 Hashcat"
                  : remoteState.health.gpuAvailable
                    ? "GPU 就绪"
                    : "仅 CPU"}
              </span>
            </div>
            <div className="remote-status-meta">
              <span>Hashcat {remoteState.health.hashcatVersion ?? "可用"}</span>
              <span>{remoteState.health.defaultDeviceMode.toUpperCase()} · -w {remoteState.health.defaultWorkloadProfile}</span>
              {remoteState.health.latencyMs !== undefined && <span>{remoteState.health.latencyMs}ms</span>}
            </div>
            {remoteState.health.devices.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 2 }}>
                {remoteState.health.devices.map((dev) => (
                  <span key={`${dev.type}-${dev.id}-${dev.name}`} className="gpu-device-chip">
                    #{dev.id} [{dev.type.toUpperCase()}] {dev.name}
                  </span>
                ))}
              </div>
            )}
            <RemoteVitalsRings vitals={remoteVitals} />
          </div>
        )}

        {remoteState.status === "error" && remoteState.errorMessage && (
          <div className="notice error-notice" role="alert" style={{ marginTop: 12 }}>
            <strong>连接失败</strong>
            <p>{remoteState.errorMessage}</p>
          </div>
        )}

        <details className="ssh-guide-details" open={!remoteState.health}>
          <summary>
            <span>云端启动与 SSH 转发命令</span>
            <span className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>-D 2 -w 3</span>
          </summary>
          <div className="ssh-guide-body">
            <div>
              <p className="guide-step-label">1. 在 Linux GPU 服务器启动</p>
              <div className="cmd-row">
                <code>{cloudStartCmd}</code>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => void copyText("cloud-start", cloudStartCmd)}
                >
                  {copiedKey === "cloud-start" ? "已复制" : "复制"}
                </button>
              </div>
            </div>

            <div>
              <p className="guide-step-label">2. 在本机终端建立 SSH 转发</p>
              <div className="ssh-helper-grid" style={{ marginBottom: 8 }}>
                <input
                  type="text"
                  className="text-input mono"
                  value={sshTarget}
                  aria-label="SSH 服务器地址"
                  placeholder="root@your-gpu-server"
                  onChange={(event) => setSshTarget(event.target.value)}
                />
                <input
                  type="text"
                  className="text-input mono"
                  value={sshPort}
                  aria-label="SSH 端口"
                  placeholder="22"
                  onChange={(event) => setSshPort(event.target.value)}
                />
                <input
                  type="text"
                  className="text-input mono"
                  value={forwardPort}
                  aria-label="映射端口"
                  readOnly
                />
              </div>
              <div className="cmd-row">
                <code>{sshTunnelCmd}</code>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => void copyText("ssh-tunnel", sshTunnelCmd)}
                >
                  {copiedKey === "ssh-tunnel" ? "已复制" : "复制"}
                </button>
              </div>
            </div>
          </div>
        </details>
      </section>

      <section className="content-card">
        <div className="section-header" style={{ marginBottom: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h3 style={{ marginBottom: 0 }}>GPU 与算力引擎</h3>
            <span className="pill tone-muted">
              {engineKind === "remote-hashcat"
                ? "远程 GPU"
                : engineKind === "tauri-hashcat"
                  ? localStatus?.gpuAvailable
                    ? "本机 GPU"
                    : "本机 Hashcat"
                  : "浏览器离线"}
            </span>
          </div>
          {onRefreshLocalGpu && (
            <button type="button" className="btn btn-sm" onClick={onRefreshLocalGpu}>
              <IconRefresh size={13} />
              检测本机 GPU
            </button>
          )}
        </div>
        <p style={{ marginBottom: 0, fontSize: 13 }}>
          桌面端自动识别内置或系统 PATH 中的 Hashcat，默认 GPU 模式（<span className="mono">-D 2 -w 3</span>）。
        </p>

        <div className="compute-controls-grid">
          <div className="form-field">
            <label htmlFor="engine-preference">算力偏好</label>
            <select
              id="engine-preference"
              className="text-input"
              value={settings.compute.enginePreference}
              onChange={(event) =>
                patchCompute({ enginePreference: event.target.value as EnginePreference })
              }
            >
              <option value="auto">自动（远程 GPU → 本机 → 浏览器）</option>
              <option value="remote-hashcat">优先远程 Linux GPU</option>
              <option value="tauri-hashcat">优先本机 Hashcat</option>
              <option value="browser">仅浏览器离线</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="device-mode">设备模式</label>
            <select
              id="device-mode"
              className="text-input"
              value={settings.compute.deviceMode}
              onChange={(event) =>
                patchCompute({ deviceMode: event.target.value as HashcatDeviceMode })
              }
            >
              <option value="gpu">GPU 加速模式（默认 · -D 2）</option>
              <option value="auto">自动（无显卡回退 CPU）</option>
              <option value="cpu">仅 CPU（-D 1）</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="workload-profile">负载档位</label>
            <select
              id="workload-profile"
              className="text-input"
              value={String(settings.compute.workloadProfile)}
              onChange={(event) =>
                patchCompute({
                  workloadProfile: Number(event.target.value) as HashcatWorkloadProfile,
                })
              }
            >
              <option value="1">1 · 低负载</option>
              <option value="2">2 · 均衡</option>
              <option value="3">3 · 高性能（默认）</option>
              <option value="4">4 · 极限</option>
            </select>
          </div>
        </div>

        {localStatus && localStatus.available && (
          <div className="remote-status-box" style={{ marginTop: 12 }}>
            <div className="remote-status-meta">
              <strong>本机 Hashcat 就绪</strong>
              <span>{localStatus.source === "sidecar" ? "内置 Sidecar" : "系统 PATH"}</span>
              {localStatus.version && <span>{localStatus.version}</span>}
              <span>{localStatus.gpuAvailable ? "已识别 GPU" : "未识别 GPU"}</span>
            </div>
            {localStatus.devices.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {localStatus.devices.map((dev) => (
                  <span key={`local-${dev.type}-${dev.id}-${dev.name}`} className="gpu-device-chip">
                    #{dev.id} [{dev.type.toUpperCase()}] {dev.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {localStatus && !localStatus.available && (
          <div className="remote-status-box" style={{ marginTop: 12 }}>
            <div className="remote-status-meta">
              <strong>未检测到本机 Hashcat</strong>
            </div>
            {isMacPlatform() ? (
              <p style={{ margin: "6px 0 0" }}>
                Hashcat 官方发行版不提供 macOS 二进制，本机无法直接跑 GPU 破解。请在上方
                「远程 Linux GPU 节点」配置一台远程算力机；如果你自己在 <code>PATH</code> 里装好了
                Hashcat（例如自行编译），刷新后本机检测仍会自动找到并使用它。
              </p>
            ) : (
              <p style={{ margin: "6px 0 0" }}>
                请参考 README 中的「自行配置 Hashcat」一节完成安装，或在上方配置「远程 Linux GPU 节点」使用远程算力。
              </p>
            )}
          </div>
        )}
      </section>

      <section className="content-card grouped-card">
        <div className="setting-row">
          <div>
            <h3>主题外观</h3>
            <p>切换深色或浅色界面</p>
          </div>
          <div className="segmented-control" role="group" aria-label="主题切换">
            <button
              type="button"
              className={settings.theme === "dark" ? "active" : ""}
              aria-pressed={settings.theme === "dark"}
              onClick={() => setTheme("dark")}
            >
              <IconMoon size={13} />
              深色
            </button>
            <button
              type="button"
              className={settings.theme === "light" ? "active" : ""}
              aria-pressed={settings.theme === "light"}
              onClick={() => setTheme("light")}
            >
              <IconSun size={13} />
              浅色
            </button>
          </div>
        </div>

        <div className="setting-row setting-divider">
          <div>
            <h3>保存找回的明文密码</h3>
            <p>关闭后立即脱敏已存历史，密码列显示「未保存」</p>
          </div>
          <button
            type="button"
            role="switch"
            className="toggle-switch"
            aria-checked={settings.savePlaintextPassword}
            aria-label="保存找回的明文密码"
            onClick={() =>
              onUpdateSettings({ savePlaintextPassword: !settings.savePlaintextPassword })
            }
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        <div className="setting-row setting-divider">
          <div>
            <h3>启动时检查更新</h3>
            <p>静默读取 GitHub Releases 最新版本号，不发送任何本机数据</p>
          </div>
          <button
            type="button"
            role="switch"
            className="toggle-switch"
            aria-checked={settings.checkUpdatesOnStartup}
            aria-label="启动时检查更新"
            onClick={() =>
              onUpdateSettings({ checkUpdatesOnStartup: !settings.checkUpdatesOnStartup })
            }
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        <div className="setting-row setting-divider">
          <div>
            <h3>清空所有历史</h3>
            <p>本地共保存 {historyCount} 条记录</p>
          </div>
          {!confirmClear ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={historyCount === 0}
              onClick={() => setConfirmClear(true)}
            >
              清空全部
            </button>
          ) : (
            <div className="table-actions">
              <button type="button" className="btn btn-sm" onClick={() => setConfirmClear(false)}>
                取消
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
              >
                确认清空
              </button>
            </div>
          )}
        </div>

        <div className="setting-row setting-divider">
          <div>
            <h3>界面语言</h3>
            <p>简体中文</p>
          </div>
          <select
            className="text-input"
            style={{ width: "auto", minWidth: 120 }}
            value={settings.language}
            disabled
            aria-label="界面语言"
          >
            <option value="zh-CN">简体中文</option>
          </select>
        </div>

        <div className="setting-row setting-divider">
          <div>
            <h3>应用版本</h3>
            <p>
              <span className="mono">v{APP_VERSION}</span>
              {updateState.status === "checking" && " · 正在检查…"}
              {updateState.status === "up-to-date" && " · 已是最新"}
              {updateState.status === "update-available" && (
                <> · 有新版本 <strong className="mono">v{updateState.latestVersion}</strong></>
              )}
              {updateState.status === "error" && ` · ${updateState.errorMessage}`}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {updateState.status === "update-available" && (
              <a
                href={updateState.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                下载新版
                <IconArrowUpRight size={13} />
              </a>
            )}
            <button
              type="button"
              className="btn btn-sm"
              disabled={updateState.status === "checking"}
              onClick={() => onCheckUpdates?.()}
            >
              <IconRefresh size={13} />
              {updateState.status === "checking" ? "检查中…" : "检查更新"}
            </button>
          </div>
        </div>
      </section>

      <section className="content-card">
        <div className="section-header" style={{ marginBottom: 6 }}>
          <h3 style={{ marginBottom: 0 }}>MCP 本地接口（stdio）</h3>
          <button type="button" className="btn btn-sm" onClick={() => void copyText("mcp", MCP_SNIPPET)}>
            {copiedKey === "mcp" ? "已复制" : "复制配置"}
          </button>
        </div>
        <p style={{ marginBottom: 0, fontSize: 13 }}>
          供本地 AI 客户端调用，默认不监听网络端口。
        </p>
        <pre className="code-block">{MCP_SNIPPET}</pre>
      </section>
    </PageShell>
  );
}
