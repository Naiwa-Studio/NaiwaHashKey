import type { ComponentType } from "react";
import type { EngineKind, PageKey, ThemeMode } from "../../core/types.ts";
import { APP_VERSION, GITHUB_REPO_URL } from "../../core/updateCheck.ts";
import type { UpdateCheckState } from "../../core/updateCheck.ts";
import {
  IconBook,
  IconChevronsUpDown,
  IconGithub,
  IconHistory,
  IconInfo,
  IconKey,
  IconMoon,
  IconSliders,
  IconSun,
} from "../icons/Icons.tsx";

interface SidebarNavProps {
  activePage: PageKey;
  onSelectPage: (page: PageKey) => void;
  historyCount: number;
  wordlistCount: number;
  isCrackActive?: boolean;
  engineKind?: EngineKind;
  remoteConnected?: boolean;
  gpuAvailable?: boolean;
  updateState?: UpdateCheckState;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  collapsed?: boolean;
}

interface NavGroup {
  label: string;
  items: Array<{
    key: PageKey;
    Icon: ComponentType<{ size?: number }>;
    label: string;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "常规",
    items: [
      { key: "crack", Icon: IconKey, label: "找回密码" },
      { key: "history", Icon: IconHistory, label: "历史记录" },
      { key: "wordlists", Icon: IconBook, label: "密码词表" },
    ],
  },
  {
    label: "系统",
    items: [
      { key: "settings", Icon: IconSliders, label: "设置" },
      { key: "about", Icon: IconInfo, label: "关于" },
    ],
  },
];

export function SidebarNav({
  activePage,
  onSelectPage,
  historyCount,
  wordlistCount,
  isCrackActive = false,
  engineKind = "browser",
  remoteConnected = false,
  gpuAvailable = false,
  updateState,
  theme = "light",
  onToggleTheme,
  collapsed = false,
}: SidebarNavProps) {
  const footerStatus =
    engineKind === "remote-hashcat" || remoteConnected
      ? "远程 GPU"
      : engineKind === "tauri-hashcat"
        ? gpuAvailable
          ? "本机 GPU"
          : "Hashcat"
        : "本地离线";

  const hasUpdate = updateState?.status === "update-available";

  return (
    <aside className={`sidebar${collapsed ? " is-collapsed" : ""}`}>
      <div className="brand" title="NaiwaHashKey · 压缩包密码找回">
        <div className="brand-mark">
          <img src="/logo.png" alt="NaiwaHashKey" className="brand-logo" width={28} height={28} />
        </div>
        {!collapsed && (
          <>
            <div className="brand-text">
              <strong>NaiwaHashKey</strong>
              <span>压缩包密码找回</span>
            </div>
            <span className="brand-chevron" aria-hidden="true">
              <IconChevronsUpDown size={14} />
            </span>
          </>
        )}
      </div>

      <nav className="nav-groups" aria-label="主导航">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="nav-group">
            {!collapsed && <div className="nav-group-label">{group.label}</div>}
            <div className="nav-list">
              {group.items.map(({ key, Icon, label }) => {
                const badge =
                  key === "history" && historyCount > 0
                    ? historyCount
                    : key === "wordlists" && wordlistCount > 0
                      ? wordlistCount
                      : null;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`nav-item${activePage === key ? " active" : ""}`}
                    aria-current={activePage === key ? "page" : undefined}
                    title={collapsed ? label : undefined}
                    onClick={() => onSelectPage(key)}
                  >
                    <span className="nav-icon" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    {!collapsed && <span className="nav-label">{label}</span>}
                    {!collapsed &&
                      (key === "crack" && isCrackActive ? (
                        <span className="nav-pulse" title="任务运行中" aria-label="运行中" />
                      ) : (
                        badge !== null && <span className="nav-badge">{badge}</span>
                      ))}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        {onToggleTheme && !collapsed && (
          <button
            type="button"
            className="sidebar-theme-btn"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "切换为浅色模式" : "切换为深色模式"}
          >
            <span className="nav-icon" aria-hidden="true">
              {theme === "dark" ? <IconSun size={14} /> : <IconMoon size={14} />}
            </span>
            <span>{theme === "dark" ? "切回浅色" : "深色模式"}</span>
          </button>
        )}

        <div className="sidebar-footer">
          <span className="offline-dot" title={footerStatus}>
            {!collapsed && footerStatus}
          </span>
          {!collapsed && (
            <div className="sidebar-footer-meta">
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sidebar-github-link"
                title="GitHub · Naiwa-Studio/NaiwaHashKey"
                aria-label="访问 GitHub 仓库：Naiwa-Studio/NaiwaHashKey"
              >
                <IconGithub size={14} />
              </a>
              {hasUpdate ? (
                <a
                  href={updateState.releaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="version-update-pill mono"
                  title={`发现新版本 v${updateState.latestVersion}，点击前往下载`}
                >
                  v{updateState.latestVersion}
                </a>
              ) : (
                <span className="mono version-text">v{APP_VERSION}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
