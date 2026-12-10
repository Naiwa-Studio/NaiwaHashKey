import { useState } from "react";
import type {
  AppSettings,
  EngineKind,
  EnginePreference,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  LocalHashcatStatus,
  RemoteSshAuthType,
  RemoteWorkerState,
  RemoteWorkerVitals,
  ThemeMode,
} from "../../core/types.ts";
import { DEFAULT_REMOTE_SSH_CONFIG } from "../../core/settings.ts";
import { parseSshQuickInput } from "../../core/crack/sshClient.ts";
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

interface SettingsPageProps {
  settings: AppSettings;
  historyCount: number;
  engineKind?: EngineKind;
  localStatus?: LocalHashcatStatus | null;
  remoteState?: RemoteWorkerState;
  remoteVitals?: RemoteWorkerVitals | null;
  sshPassword?: string;
  onSshPasswordChange?: (value: string) => void;
  updateState?: UpdateCheckState;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearHistory: () => void;
  onTestRemoteConnection?: () => void;
  onDisconnectRemote?: () => void;
  onRefreshLocalGpu?: () => void;
  onCheckUpdates?: () => void;
}

const MCP_SNIPPET = `{
  "mcpServers": {
    "naiwahashkey": {
      "command": "npx",
      "args": ["-y", "naiwahashkey-mcp"]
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

export function SettingsPage({
  settings,
  historyCount,
  engineKind = "browser",
  localStatus = null,
  remoteState = DEFAULT_REMOTE_STATE,
  remoteVitals = null,
  sshPassword = "",
  onSshPasswordChange,
  updateState = { status: "idle", currentVersion: APP_VERSION },
  onUpdateSettings,
  onClearHistory,
  onTestRemoteConnection,
  onDisconnectRemote,
  onRefreshLocalGpu,
  onCheckUpdates,
}: SettingsPageProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const ssh = settings.remoteWorker.ssh ?? DEFAULT_REMOTE_SSH_CONFIG;
  const connMode = settings.remoteWorker.connectionMode ?? "ssh";
  const hwmonTempAbort = settings.compute.hwmonTempAbort ?? 95;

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

  function patchSsh(patch: Partial<NonNullable<AppSettings["remoteWorker"]["ssh"]>>) {
    patchRemote({
      ssh: {
        ...ssh,
        ...patch,
      },
    });
  }

  function handleHostInput(raw: string) {
    const parsed = parseSshQuickInput(raw);
    if (parsed) {
      patchSsh({
        host: parsed.host ?? ssh.host,
        ...(parsed.port ? { port: parsed.port } : {}),
        ...(parsed.username ? { username: parsed.username } : {}),
      });
      return;
    }
    patchSsh({ host: raw });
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
          : { label: "未连接", tone: "tone-warning" };

  return (
    <PageShell
      id="settings-title"
      title="设置"
      subtitle="配置外观主题、隐私策略、本机 GPU 温控及远程 SSH 算力节点。"
      narrow
    >
      {/* 1. 常用设置置顶 */}
      <section className="content-card grouped-card">
        <div className="setting-row">
          <div>
            <h3>界面外观</h3>
            <p>默认浅色，可随时切换护眼深灰</p>
          </div>
          <div className="segmented-control" role="group" aria-label="主题切换">
            <button
              type="button"
              className={settings.theme === "light" ? "active" : ""}
              aria-pressed={settings.theme === "light"}
              onClick={() => setTheme("light")}
            >
              <IconSun size={13} />
              浅色
            </button>
            <button
              type="button"
              className={settings.theme === "dark" ? "active" : ""}
              aria-pressed={settings.theme === "dark"}
              onClick={() => setTheme("dark")}
            >
              <IconMoon size={13} />
              深灰
            </button>
          </div>
        </div>

        <div className="setting-row setting-divider">
          <div>
            <h3>保存找回的明文密码</h3>
            <p>关闭后立即脱敏历史记录，密码列显示「未保存」</p>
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
            <p>仅检测 GitHub 最新版本，不上传任何数据</p>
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
            <h3>清空历史记录</h3>
            <p>本地共 {historyCount} 条记录</p>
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
            <h3>当前版本</h3>
            <p>
              <span className="mono">v{APP_VERSION}</span>
              {updateState.status === "checking" && " · 正在检查…"}
              {updateState.status === "up-to-date" && " · 已是最新"}
              {updateState.status === "update-available" && (
                <> · 发现新版本 <strong className="mono">v{updateState.latestVersion}</strong></>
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

      {/* 2. 算力加速与温控 */}
      <section className="content-card">
        <div className="section-header" style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h3 style={{ marginBottom: 0 }}>算力加速与温控</h3>
            <span className={`pill ${engineKind === "browser" ? "tone-muted" : "tone-success"}`}>
              {engineKind === "remote-hashcat"
                ? "远程 GPU"
                : engineKind === "tauri-hashcat"
                  ? localStatus?.gpuAvailable
                    ? "本机 GPU 就绪"
                    : "本机 Hashcat"
                  : "本地离线 CPU"}
            </span>
          </div>
          {onRefreshLocalGpu && (
            <button type="button" className="btn btn-sm" onClick={onRefreshLocalGpu}>
              <IconRefresh size={13} />
              重新检测
            </button>
          )}
        </div>

        <div className="compute-controls-grid">
          <div className="form-field">
            <label htmlFor="workload-profile">运行性能档位</label>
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
              <option value="1">省电（低发热，电脑流畅）</option>
              <option value="2">均衡（推荐笔记本）</option>
              <option value="3">高速（默认）</option>
              <option value="4">满载（最高速度）</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="hwmon-temp-abort">显卡高温保护上限</label>
            <select
              id="hwmon-temp-abort"
              className="text-input"
              value={String(hwmonTempAbort)}
              onChange={(event) =>
                patchCompute({ hwmonTempAbort: Number(event.target.value) })
              }
            >
              <option value="85">85°C（保守护卡）</option>
              <option value="95">95°C（默认推荐）</option>
              <option value="100">100°C（较高上限）</option>
              <option value="0">关闭温控保护（解决误报/中断）</option>
            </select>
          </div>
        </div>

        {localStatus?.available && localStatus.devices.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {localStatus.devices.map((dev) => (
              <span key={`local-${dev.type}-${dev.id}-${dev.name}`} className="gpu-device-chip">
                {dev.type === "gpu" ? "GPU" : "CPU"} · {dev.name}
              </span>
            ))}
          </div>
        )}

        <details className="inline-collapse" style={{ marginTop: 12 }}>
          <summary>高级算力选项（算力偏好 / 设备模式）</summary>
          <div className="compute-controls-grid" style={{ paddingTop: 10 }}>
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
                <option value="auto">自动（远程 GPU → 本机 → 离线）</option>
                <option value="remote-hashcat">优先远程 GPU</option>
                <option value="tauri-hashcat">优先本机显卡</option>
                <option value="browser">仅本地 CPU</option>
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
                <option value="gpu">优先显卡（GPU）</option>
                <option value="auto">自动（无显卡用 CPU）</option>
                <option value="cpu">仅 CPU</option>
              </select>
            </div>
          </div>
        </details>
      </section>

      {/* 3. 远程 GPU（内置自动 SSH 直连，极简填 IP） */}
      <section className="content-card">
        <div className="section-header" style={{ marginBottom: settings.remoteWorker.enabled ? 8 : 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h3 style={{ marginBottom: 0 }}>远程 GPU 加速</h3>
            <span className={`pill ${remoteStatusPill.tone}`}>{remoteStatusPill.label}</span>
          </div>
          <button
            type="button"
            role="switch"
            className="toggle-switch"
            aria-checked={settings.remoteWorker.enabled}
            aria-label="启用远程 GPU 加速"
            onClick={() => {
              const nextEnabled = !settings.remoteWorker.enabled;
              patchRemote({ enabled: nextEnabled });
              if (!nextEnabled) onDisconnectRemote?.();
            }}
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        {!settings.remoteWorker.enabled ? (
          <p style={{ margin: "6px 0 0", fontSize: 12.5 }}>
            开启后直接填 Linux GPU 服务器 IP 与密码，软件自动 SSH 连接并打通隧道，无需手动建隧道。
          </p>
        ) : (
          <>
            {connMode === "ssh" ? (
              <>
                <div className="ssh-direct-grid">
                  <div className="form-field">
                    <label htmlFor="remote-ssh-host">服务器 IP / 域名（支持直接粘贴 ssh 命令）</label>
                    <input
                      id="remote-ssh-host"
                      type="text"
                      className="text-input mono"
                      value={ssh.host}
                      placeholder="1.2.3.4 或直接粘贴 ssh -p 12345 root@host"
                      onChange={(event) => handleHostInput(event.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="remote-ssh-port">SSH 端口</label>
                    <input
                      id="remote-ssh-port"
                      type="number"
                      min={1}
                      max={65535}
                      className="text-input mono"
                      value={ssh.port}
                      onChange={(event) =>
                        patchSsh({ port: Math.max(1, Math.min(65535, Number(event.target.value) || 22)) })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="remote-ssh-user">用户名</label>
                    <input
                      id="remote-ssh-user"
                      type="text"
                      className="text-input mono"
                      value={ssh.username}
                      placeholder="root"
                      onChange={(event) => patchSsh({ username: event.target.value })}
                    />
                  </div>
                </div>

                <div className="ssh-auth-row">
                  <div className="segmented-control" role="group" aria-label="SSH 登录方式">
                    <button
                      type="button"
                      className={ssh.authType === "password" ? "active" : ""}
                      onClick={() => patchSsh({ authType: "password" as RemoteSshAuthType })}
                    >
                      密码登录
                    </button>
                    <button
                      type="button"
                      className={ssh.authType === "key" ? "active" : ""}
                      onClick={() => patchSsh({ authType: "key" as RemoteSshAuthType })}
                    >
                      私钥文件
                    </button>
                  </div>

                  {ssh.authType === "password" ? (
                    <div className="token-input-row" style={{ flex: 1 }}>
                      <input
                        id="remote-ssh-password"
                        type={showPassword ? "text" : "password"}
                        className="text-input mono"
                        value={sshPassword}
                        placeholder="输入服务器 SSH 密码（仅存本次内存）"
                        autoComplete="off"
                        onChange={(event) => onSshPasswordChange?.(event.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label={showPassword ? "隐藏密码" : "显示密码"}
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                      </button>
                    </div>
                  ) : (
                    <input
                      id="remote-ssh-keypath"
                      type="text"
                      className="text-input mono"
                      style={{ flex: 1 }}
                      value={ssh.keyPath}
                      placeholder="留空自动使用 ~/.ssh/id_ed25519 或 id_rsa"
                      onChange={(event) => patchSsh({ keyPath: event.target.value })}
                    />
                  )}
                </div>

                <div className="remote-options-row">
                  <label className="inline-check">
                    <input
                      type="checkbox"
                      checked={ssh.autoBootstrap}
                      onChange={(event) => patchSsh({ autoBootstrap: event.target.checked })}
                    />
                    <span>远端未启动算力服务时，自动安装并启动</span>
                  </label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {remoteState.status === "connected" && onDisconnectRemote && (
                      <button type="button" className="btn btn-sm" onClick={onDisconnectRemote}>
                        断开
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={remoteState.status === "connecting" || !ssh.host.trim()}
                      onClick={() => onTestRemoteConnection?.()}
                    >
                      {remoteState.status === "connecting"
                        ? "正在连接…"
                        : remoteState.status === "connected"
                          ? "重新连接"
                          : "连接远程 GPU"}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="remote-form-grid">
                  <div className="form-field">
                    <label htmlFor="remote-endpoint">服务地址 / 端口</label>
                    <input
                      id="remote-endpoint"
                      type="text"
                      className="text-input mono"
                      value={settings.remoteWorker.endpoint}
                      placeholder="127.0.0.1:8787"
                      onChange={(event) => patchRemote({ endpoint: event.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="remote-token">访问密钥（Token）</label>
                    <div className="token-input-row">
                      <input
                        id="remote-token"
                        type={showToken ? "text" : "password"}
                        className="text-input mono"
                        value={settings.remoteWorker.token}
                        placeholder="nwk_..."
                        autoComplete="off"
                        onChange={(event) => patchRemote({ token: event.target.value })}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label={showToken ? "隐藏密钥" : "显示密钥"}
                        onClick={() => setShowToken((prev) => !prev)}
                      >
                        {showToken ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="remote-options-row">
                  <label className="inline-check">
                    <input
                      type="checkbox"
                      checked={settings.remoteWorker.rememberToken}
                      onChange={(event) => patchRemote({ rememberToken: event.target.checked })}
                    />
                    <span>记住密钥</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={remoteState.status === "connecting"}
                    onClick={() => onTestRemoteConnection?.()}
                  >
                    {remoteState.status === "connecting" ? "连接中…" : "连接测试"}
                  </button>
                </div>
              </>
            )}

            {remoteState.status === "connected" && remoteState.health && (
              <div className="remote-status-box">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 13 }}>
                    {connMode === "ssh" && ssh.host ? `已通过 SSH 连接：${ssh.host}` : `已连接：${remoteState.normalizedUrl ?? settings.remoteWorker.endpoint}`}
                  </strong>
                  <span className={`pill ${remoteState.health.hashcatAvailable ? (remoteState.health.gpuAvailable ? "tone-success" : "tone-warning") : "tone-danger"}`}>
                    {!remoteState.health.hashcatAvailable
                      ? "缺少 Hashcat"
                      : remoteState.health.gpuAvailable
                        ? "GPU 就绪"
                        : "仅 CPU"}
                  </span>
                </div>
                {remoteState.health.devices.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                    {remoteState.health.devices.map((dev) => (
                      <span key={`${dev.type}-${dev.id}-${dev.name}`} className="gpu-device-chip">
                        {dev.type === "gpu" ? "GPU" : "CPU"} · {dev.name}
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

            <details className="inline-collapse" style={{ marginTop: 12 }}>
              <summary>高级选项（切换手动直连 / 远端端口）</summary>
              <div className="compute-controls-grid" style={{ paddingTop: 10 }}>
                <div className="form-field">
                  <label htmlFor="remote-conn-mode">连接方式</label>
                  <select
                    id="remote-conn-mode"
                    className="text-input"
                    value={connMode}
                    onChange={(event) =>
                      patchRemote({ connectionMode: event.target.value === "direct" ? "direct" : "ssh" })
                    }
                  >
                    <option value="ssh">自动 SSH 直连（推荐，填 IP 即可）</option>
                    <option value="direct">手动直连已有端口（网页版/自定义隧道）</option>
                  </select>
                </div>

                {connMode === "ssh" && (
                  <div className="form-field">
                    <label htmlFor="remote-worker-port">远端算力端口</label>
                    <input
                      id="remote-worker-port"
                      type="number"
                      min={1}
                      max={65535}
                      className="text-input mono"
                      value={ssh.remotePort}
                      onChange={(event) =>
                        patchSsh({
                          remotePort: Math.max(1, Math.min(65535, Number(event.target.value) || 8787)),
                        })
                      }
                    />
                  </div>
                )}
              </div>
            </details>
          </>
        )}
      </section>

      {/* 4. 开发者 MCP 配置（默认折叠） */}
      <section className="content-card">
        <details className="inline-collapse">
          <summary>开发者 / AI 工具接入（MCP）</summary>
          <div style={{ paddingTop: 10 }}>
            <div className="section-header" style={{ marginBottom: 6 }}>
              <p style={{ margin: 0, fontSize: 12.5 }}>
                接入 Claude / Codex 等 AI 后，可直接用自然语言描述任意组合（如“abd12 或 abd@”）让 AI 调工具跑。
              </p>
              <button type="button" className="btn btn-sm" onClick={() => void copyText("mcp", MCP_SNIPPET)}>
                {copiedKey === "mcp" ? "已复制" : "复制配置"}
              </button>
            </div>
            <pre className="code-block">{MCP_SNIPPET}</pre>
          </div>
        </details>
      </section>
    </PageShell>
  );
}
