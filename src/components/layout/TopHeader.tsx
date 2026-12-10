import { useEffect, useMemo, useRef, useState } from "react";
import type { EngineKind, PageKey, ThemeMode, UiExperienceMode } from "../../core/types.ts";
import { GITHUB_REPO_URL } from "../../core/updateCheck.ts";
import {
  IconBook,
  IconGithub,
  IconHistory,
  IconInfo,
  IconKey,
  IconMoon,
  IconPanelLeft,
  IconSearch,
  IconSliders,
  IconSun,
  IconX,
} from "../icons/Icons.tsx";

interface TopHeaderProps {
  activePage: PageKey;
  onSelectPage: (page: PageKey) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  uiMode: UiExperienceMode;
  onSwitchUiMode: (mode: UiExperienceMode) => void;
  engineKind?: EngineKind;
  remoteConnected?: boolean;
  gpuAvailable?: boolean;
}

const PAGE_LABELS: Record<PageKey, string> = {
  crack: "找回密码",
  history: "历史记录",
  wordlists: "密码词表",
  settings: "设置",
  about: "关于",
};

interface CommandAction {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords: string;
  run: () => void;
}

export function TopHeader({
  activePage,
  onSelectPage,
  sidebarCollapsed,
  onToggleSidebar,
  theme,
  onToggleTheme,
  uiMode,
  onSwitchUiMode,
  engineKind = "browser",
  remoteConnected = false,
  gpuAvailable = false,
}: TopHeaderProps) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (event.key === "Escape" && cmdOpen) {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen]);

  useEffect(() => {
    if (cmdOpen) {
      setCmdQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [cmdOpen]);

  const actions = useMemo<CommandAction[]>(
    () => [
      {
        id: "nav-crack",
        group: "导航页面",
        label: "找回密码",
        hint: "拖入压缩包开始找回",
        keywords: "crack password zip rar 7z 找回 破解",
        run: () => onSelectPage("crack"),
      },
      {
        id: "nav-history",
        group: "导航页面",
        label: "历史记录",
        hint: "查看本地找回记录",
        keywords: "history 历史 记录",
        run: () => onSelectPage("history"),
      },
      {
        id: "nav-wordlists",
        group: "导航页面",
        label: "密码词表",
        hint: "管理内置与自定义字典",
        keywords: "wordlists dict 词表 字典",
        run: () => onSelectPage("wordlists"),
      },
      {
        id: "nav-settings",
        group: "导航页面",
        label: "设置",
        hint: "外观、GPU 与远程节点",
        keywords: "settings gpu ssh theme 设置 算力",
        run: () => onSelectPage("settings"),
      },
      {
        id: "nav-about",
        group: "导航页面",
        label: "关于",
        hint: "开源协议与版本信息",
        keywords: "about sponsor github 关于",
        run: () => onSelectPage("about"),
      },
      {
        id: "act-theme",
        group: "快捷操作",
        label: theme === "dark" ? "切换为浅色主题" : "切换为深色主题",
        hint: "Light / Dark",
        keywords: "theme dark light 主题 浅色 深色 深灰",
        run: onToggleTheme,
      },
      {
        id: "act-mode",
        group: "快捷操作",
        label: uiMode === "pro" ? "切换为普通模式" : "切换为专业模式",
        hint: "Simple / Pro",
        keywords: "mode simple pro 普通 专业 模式",
        run: () => {
          onSelectPage("crack");
          onSwitchUiMode(uiMode === "pro" ? "simple" : "pro");
        },
      },
    ],
    [onSelectPage, onToggleTheme, onSwitchUiMode, theme, uiMode],
  );

  const filteredActions = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.hint?.toLowerCase().includes(q) ?? false) ||
        a.keywords.toLowerCase().includes(q),
    );
  }, [actions, cmdQuery]);

  const engineLabel =
    engineKind === "remote-hashcat" || remoteConnected
      ? "远程 GPU"
      : engineKind === "tauri-hashcat"
        ? gpuAvailable
          ? "本机 GPU"
          : "Hashcat"
        : "本地离线";

  function renderIcon(id: string) {
    if (id === "nav-crack") return <IconKey size={14} />;
    if (id === "nav-history") return <IconHistory size={14} />;
    if (id === "nav-wordlists") return <IconBook size={14} />;
    if (id === "nav-settings") return <IconSliders size={14} />;
    if (id === "nav-about") return <IconInfo size={14} />;
    if (id === "act-theme") return theme === "dark" ? <IconSun size={14} /> : <IconMoon size={14} />;
    return <IconSliders size={14} />;
  }

  return (
    <>
      <header className="top-header" role="banner">
        <div className="top-header-left">
          <button
            type="button"
            className="header-icon-btn"
            onClick={onToggleSidebar}
            title={sidebarCollapsed ? "展开侧边栏" : "收起侧边栏"}
            aria-label={sidebarCollapsed ? "展开侧边栏" : "收起侧边栏"}
          >
            <IconPanelLeft size={16} />
          </button>
          <span className="header-sep" aria-hidden="true" />
          <nav className="header-breadcrumb" aria-label="当前位置">
            <span className="header-crumb-root">NaiwaHashKey</span>
            <span className="header-crumb-slash" aria-hidden="true">/</span>
            <span className="header-crumb-current">{PAGE_LABELS[activePage]}</span>
          </nav>
        </div>

        <div className="top-header-right">
          <button
            type="button"
            className="header-search-trigger"
            onClick={() => setCmdOpen(true)}
            aria-label="打开快捷命令搜索"
          >
            <IconSearch size={14} />
            <span>搜索…</span>
            <kbd className="header-kbd">⌘K</kbd>
          </button>

          <span className="header-status-chip" title="当前算力引擎状态">
            <span className="header-status-dot" aria-hidden="true" />
            <span>{engineLabel}</span>
          </span>

          <button
            type="button"
            className="header-icon-btn"
            onClick={onToggleTheme}
            title={theme === "dark" ? "切换为浅色主题" : "切换为深色主题"}
            aria-label={theme === "dark" ? "切换为浅色主题" : "切换为深色主题"}
          >
            {theme === "dark" ? <IconSun size={15} /> : <IconMoon size={15} />}
          </button>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="header-icon-btn"
            title="GitHub · Naiwa-Studio/NaiwaHashKey"
            aria-label="访问 GitHub 仓库"
          >
            <IconGithub size={15} />
          </a>
        </div>
      </header>

      {cmdOpen && (
        <div
          className="cmd-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="快捷命令面板"
          onClick={() => setCmdOpen(false)}
        >
          <div className="cmd-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="cmd-input-row">
              <IconSearch size={15} />
              <input
                ref={inputRef}
                type="text"
                className="cmd-input"
                value={cmdQuery}
                placeholder="输入页面名称或操作（如 历史、词表、深色）…"
                onChange={(e) => setCmdQuery(e.target.value)}
              />
              <button
                type="button"
                className="header-icon-btn"
                aria-label="关闭搜索"
                onClick={() => setCmdOpen(false)}
              >
                <IconX size={14} />
              </button>
            </div>
            <div className="cmd-list">
              {filteredActions.length === 0 ? (
                <div className="cmd-empty">没有匹配的功能或页面</div>
              ) : (
                ["导航页面", "快捷操作"].map((group) => {
                  const items = filteredActions.filter((a) => a.group === group);
                  if (items.length === 0) return null;
                  return (
                    <div key={group} className="cmd-group">
                      <div className="cmd-group-title">{group}</div>
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className="cmd-item"
                          onClick={() => {
                            item.run();
                            setCmdOpen(false);
                          }}
                        >
                          <span className="cmd-item-left">
                            {renderIcon(item.id)}
                            <span>{item.label}</span>
                          </span>
                          {item.hint && <span className="cmd-item-hint">{item.hint}</span>}
                        </button>
                      ))}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
