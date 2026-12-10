import { APP_VERSION, GITHUB_REPO_URL } from "../../core/updateCheck.ts";
import type { UpdateCheckState } from "../../core/updateCheck.ts";
import { IconArrowUpRight, IconGithub, IconRefresh } from "../icons/Icons.tsx";
import { PageShell } from "../layout/PageShell.tsx";

interface AboutSponsorProps {
  updateState?: UpdateCheckState;
  onCheckUpdates?: () => void;
}

interface SponsorChannel {
  name: string;
  desc: string;
  href?: string;
}

const SPONSOR_CHANNELS: SponsorChannel[] = [
  { name: "爱发电", desc: "中文平台 · 支持赞助", href: "https://ifdian.net/a/naiwalol" },
  { name: "Ko-fi", desc: "请喝咖啡 · 支持赞助", href: "https://ko-fi.com/naiwalol" },
  { name: "GitHub Sponsors", desc: "开源赞助 · 即将开放" },
];

export function AboutSponsor({
  updateState = { status: "idle", currentVersion: APP_VERSION },
  onCheckUpdates,
}: AboutSponsorProps) {
  return (
    <PageShell
      id="about-title"
      title="关于"
      subtitle="开源协议、版本更新与社区赞助渠道。"
      narrow
    >
      <article className="content-card about-brand-card">
        <img src="/logo.png" alt="NaiwaHashKey" className="about-brand-logo" width={68} height={68} />
        <div>
          <h3>NaiwaHashKey</h3>
          <p style={{ marginBottom: 0 }}>
            开源、离线优先的压缩包密码找回工具，支持 ZIP（ZipCrypto / WinZip AES）、RAR5 与 7z，
            提供本机 GPU（Hashcat）、自建 Linux GPU 节点与浏览器离线碰撞，原文件始终留在本地。
          </p>
        </div>
      </article>

      <article className="content-card grouped-card">
        <div className="setting-row">
          <div>
            <h3>开源仓库</h3>
            <p>Apache-2.0 协议完全开源</p>
          </div>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
          >
            <IconGithub size={14} />
            <span>Naiwa-Studio/NaiwaHashKey</span>
            <IconArrowUpRight size={13} />
          </a>
        </div>

        <div className="setting-row setting-divider">
          <div>
            <h3>版本与更新</h3>
            <p>
              当前版本 <span className="mono">v{APP_VERSION}</span>
              {updateState.status === "checking" && " · 正在检查 GitHub Releases…"}
              {updateState.status === "up-to-date" && " · 已是最新版本"}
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
                前往下载
                <IconArrowUpRight size={13} />
              </a>
            )}
            {onCheckUpdates && (
              <button
                type="button"
                className="btn btn-sm"
                disabled={updateState.status === "checking"}
                onClick={onCheckUpdates}
              >
                <IconRefresh size={13} />
                {updateState.status === "checking" ? "检查中…" : "检查更新"}
              </button>
            )}
          </div>
        </div>
      </article>

      <article className="content-card disclaimer-card" aria-label="免责声明">
        <h3>免责声明</h3>
        <p style={{ marginBottom: 0 }}>
          NaiwaHashKey 仅供用户找回<strong>自己拥有或已获授权</strong>
          的加密文件的密码。请勿用于未经授权访问他人数据。使用者须对其行为自行承担法律责任。
        </p>
      </article>

      <article className="content-card">
        <div className="section-header" style={{ marginBottom: 8 }}>
          <h3 style={{ marginBottom: 0 }}>赞助支持</h3>
          <span className="pill tone-muted">纯自愿捐赠 · 不绑定功能</span>
        </div>
        <p style={{ marginBottom: 0 }}>
          NaiwaHashKey 永久免费开源。如果它帮到了你，欢迎请作者喝杯咖啡：
        </p>
        <div className="sponsor-grid">
          {SPONSOR_CHANNELS.map((channel) =>
            channel.href ? (
              <a
                key={channel.name}
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="sponsor-card sponsor-card-link"
              >
                <div className="sponsor-card-head">
                  <strong>{channel.name}</strong>
                  <IconArrowUpRight size={14} />
                </div>
                <span>{channel.desc}</span>
              </a>
            ) : (
              <button
                key={channel.name}
                type="button"
                className="sponsor-card"
                disabled
                title="赞助链接即将开放"
              >
                <strong>{channel.name}</strong>
                <span>{channel.desc}</span>
              </button>
            ),
          )}
        </div>
      </article>
    </PageShell>
  );
}
