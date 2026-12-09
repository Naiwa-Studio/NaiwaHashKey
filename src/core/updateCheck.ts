export const APP_VERSION = "0.3.0";
export const GITHUB_REPO = "Naiwa-Studio/NaiwaHashKey";
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`;
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const GITHUB_LATEST_RELEASE_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

export type UpdateCheckState =
  | { status: "idle"; currentVersion: string }
  | { status: "checking"; currentVersion: string }
  | {
      status: "update-available";
      currentVersion: string;
      latestVersion: string;
      releaseUrl: string;
      releaseName: string;
      publishedAt: string | null;
    }
  | { status: "up-to-date"; currentVersion: string; latestVersion: string }
  | { status: "error"; currentVersion: string; errorMessage: string };

export interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string | null;
}

const PRERELEASE_IDENT = /^(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)$/;
const BUILD_IDENT = /^[0-9A-Za-z-]+$/;

export function parseSemver(input: string): ParsedSemver | null {
  const cleaned = input.trim().replace(/^v/i, "");
  const match = cleaned.match(/^(\d+)\.(\d+)\.(\d+)(?:-([^+]+))?(?:\+(.+))?$/);
  if (!match) return null;
  const prerelease = match[4] ?? null;
  if (prerelease !== null) {
    const parts = prerelease.split(".");
    if (parts.some((part) => !PRERELEASE_IDENT.test(part))) return null;
  }
  const buildMeta = match[5] ?? null;
  if (buildMeta !== null) {
    const parts = buildMeta.split(".");
    if (parts.some((part) => !BUILD_IDENT.test(part))) return null;
  }
  return {
    major: Number.parseInt(match[1], 10),
    minor: Number.parseInt(match[2], 10),
    patch: Number.parseInt(match[3], 10),
    prerelease,
  };
}

function comparePrerelease(a: string, b: string): number {
  const pa = a.split(".");
  const pb = b.split(".");
  const len = Math.min(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    if (pa[i] === pb[i]) continue;
    const aNum = /^\d+$/.test(pa[i]);
    const bNum = /^\d+$/.test(pb[i]);
    if (aNum && bNum) {
      const na = BigInt(pa[i]);
      const nb = BigInt(pb[i]);
      return na > nb ? 1 : -1;
    }
    if (aNum) return -1;
    if (bNum) return 1;
    return pa[i] > pb[i] ? 1 : -1;
  }
  if (pa.length === pb.length) return 0;
  return pa.length > pb.length ? 1 : -1;
}

/**
 * Returns 1 if a > b, -1 if a < b, 0 if equal.
 * Follows SemVer 2.0.0 precedence: numeric prerelease identifiers compare
 * numerically, and stable releases sort higher than prereleases.
 */
export function compareSemver(a: string, b: string): number {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;
  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;
  if (pa.prerelease === pb.prerelease) return 0;
  if (pa.prerelease === null) return 1;
  if (pb.prerelease === null) return -1;
  return comparePrerelease(pa.prerelease, pb.prerelease);
}

function sanitizeReleaseUrl(candidate: unknown): string {
  if (typeof candidate !== "string") return GITHUB_RELEASES_URL;
  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === "https:" &&
      parsed.hostname === "github.com" &&
      parsed.pathname.toLowerCase().startsWith(`/${GITHUB_REPO.toLowerCase()}/`)
    ) {
      return parsed.toString();
    }
  } catch {
    // Fall through to safe default
  }
  return GITHUB_RELEASES_URL;
}

export async function checkForUpdates(options?: {
  currentVersion?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}): Promise<UpdateCheckState> {
  const currentVersion = options?.currentVersion ?? APP_VERSION;
  const fetchFn = options?.fetchFn ?? fetch;
  const timeoutMs = options?.timeoutMs ?? 6000;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(GITHUB_LATEST_RELEASE_API, {
      method: "GET",
      headers: {
        Accept: "application/vnd.github+json",
      },
      signal: controller.signal,
    });

    if (response.status === 404) {
      // Repository has no published releases yet.
      return {
        status: "up-to-date",
        currentVersion,
        latestVersion: currentVersion,
      };
    }

    if (!response.ok) {
      return {
        status: "error",
        currentVersion,
        errorMessage: `检查失败（HTTP ${response.status}）`,
      };
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const rawTag = typeof payload?.tag_name === "string" ? payload.tag_name.trim() : "";
    const parsedLatest = parseSemver(rawTag);
    if (!parsedLatest) {
      return {
        status: "error",
        currentVersion,
        errorMessage: "未读取到有效的版本号。",
      };
    }

    const normalizedLatest = `${parsedLatest.major}.${parsedLatest.minor}.${parsedLatest.patch}${parsedLatest.prerelease ? `-${parsedLatest.prerelease}` : ""}`;
    if (compareSemver(normalizedLatest, currentVersion) > 0) {
      const releaseName =
        typeof payload.name === "string" && payload.name.trim()
          ? payload.name.trim()
          : `v${normalizedLatest}`;
      return {
        status: "update-available",
        currentVersion,
        latestVersion: normalizedLatest,
        releaseUrl: sanitizeReleaseUrl(payload.html_url),
        releaseName,
        publishedAt: typeof payload.published_at === "string" ? payload.published_at : null,
      };
    }

    return {
      status: "up-to-date",
      currentVersion,
      latestVersion: normalizedLatest,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        status: "error",
        currentVersion,
        errorMessage: "连接 GitHub 超时，请稍后再试。",
      };
    }
    return {
      status: "error",
      currentVersion,
      errorMessage: "无法连接 GitHub，当前处于离线或网络受限状态。",
    };
  } finally {
    clearTimeout(timer);
  }
}
