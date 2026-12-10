import { invoke } from "@tauri-apps/api/core";
import type { RemoteSshAuthType } from "../types.ts";

export interface SshConnectParams {
  host: string;
  port: number;
  username: string;
  authType: RemoteSshAuthType;
  password?: string;
  keyPath?: string;
  remotePort?: number;
  token?: string;
  autoBootstrap?: boolean;
}

export interface SshTunnelInfo {
  localEndpoint: string;
  token: string;
  host: string;
  port: number;
  username: string;
  remotePort: number;
  fingerprint: string;
  bootstrapped: boolean;
}

export function isTauriDesktop(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

/**
 * Parse a pasted SSH command or user@host:port string such as:
 *   "ssh -p 34567 root@connect.bjb1.seetacloud.com"
 *   "root@1.2.3.4:2222"
 *   "1.2.3.4"
 */
export function parseSshQuickInput(raw: string): {
  host?: string;
  port?: number;
  username?: string;
} | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const isCommand = /^ssh\s+/i.test(trimmed) || trimmed.includes("@") || /:\d{1,5}$/.test(trimmed);
  if (!isCommand) return null;

  let port: number | undefined;
  let username: string | undefined;
  let host: string | undefined;

  const portMatch = trimmed.match(/(?:^|\s)-p\s*(\d{1,5})(?:\s|$)/);
  if (portMatch) {
    const p = Number(portMatch[1]);
    if (p >= 1 && p <= 65535) port = p;
  }

  const userHostMatch = trimmed.match(/([A-Za-z0-9._-]+)@([A-Za-z0-9._-]+)(?::(\d{1,5}))?/);
  if (userHostMatch) {
    username = userHostMatch[1];
    host = userHostMatch[2];
    if (userHostMatch[3]) {
      const p = Number(userHostMatch[3]);
      if (p >= 1 && p <= 65535) port = p;
    }
  } else {
    const hostPortMatch = trimmed.match(/^([A-Za-z0-9._-]+):(\d{1,5})$/);
    if (hostPortMatch) {
      host = hostPortMatch[1];
      const p = Number(hostPortMatch[2]);
      if (p >= 1 && p <= 65535) port = p;
    }
  }

  if (!host && !port && !username) return null;
  return { host, port, username };
}

export async function connectRemoteSsh(
  params: SshConnectParams,
  invokeFn: typeof invoke = invoke,
): Promise<SshTunnelInfo> {
  if (!isTauriDesktop() && invokeFn === invoke) {
    throw new Error("自动 SSH 直连仅在桌面客户端中可用；网页版请切换到「高级 → 手动直连模式」。");
  }
  return invokeFn<SshTunnelInfo>("connect_remote_ssh", { request: params });
}

export async function disconnectRemoteSsh(invokeFn: typeof invoke = invoke): Promise<void> {
  if (!isTauriDesktop() && invokeFn === invoke) return;
  try {
    await invokeFn("disconnect_remote_ssh");
  } catch {
    // Best-effort cleanup
  }
}

export async function getRemoteSshStatus(
  invokeFn: typeof invoke = invoke,
): Promise<SshTunnelInfo | null> {
  if (!isTauriDesktop() && invokeFn === invoke) return null;
  try {
    return await invokeFn<SshTunnelInfo | null>("get_remote_ssh_status");
  } catch {
    return null;
  }
}
