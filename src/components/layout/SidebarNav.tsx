import type { ComponentType } from "react";
import type { EngineKind, PageKey } from "../../core/types.ts";
import { APP_VERSION, GITHUB_REPO_URL } from "../../core/updateCheck.ts";
import type { UpdateCheckState } from "../../core/updateCheck.ts";
import {
  IconBook,
  IconGithub,
  IconHistory,
  IconInfo,
  IconKey,
  IconSliders,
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
}

const NAV_ITEMS: Array<{
  key: PageKey;
  Icon: ComponentType<{ size?: number }>;
  label: string;
}> = [
  { key: "crack", Icon: IconKey, label: "破解" },
  { key: "history", Icon: IconHistory, label: "历史" },
  { key: "wordlists", Icon: IconBook, label: "词表" },
  { key: "about", Icon: IconInfo, label: "关于" },
  { key: "settings", Icon: IconSliders, label: "设置" },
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
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <img src="/logo.png" alt="NaiwaHashKey" className="brand-logo" width={34} height={34} />
        </div>
        <div className="brand-text">
          <strong>NaiwaHashKey</strong>
          <span>压缩包密码找回</span>
        </div>
      </div>

      <nav className="nav-list" aria-label="主导航">
        {NAV_ITEMS.map(({ key, Icon, label }) => {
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
              onClick={() => onSelectPage(key)}
            >
              <span className="nav-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <span>{label}</span>
              {key === "crack" && isCrackActive ? (
                <span className="nav-pulse" title="任务运行中" aria-label="运行中" />
              ) : (
                badge !== null && <span className="nav-badge">{badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span className="offline-dot">{footerStatus}</span>
        <div className="sidebar-footer-meta">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sidebar-github-link"
            title="GitHub · Naiwa-Studio/NaiwaHashKey"
            aria-label="访问 GitHub 仓库：Naiwa-Studio/NaiwaHashKey"
          >
            <IconGithub size={15} />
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
      </div>
    </aside>
  );
}
