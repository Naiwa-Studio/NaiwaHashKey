use russh::client::{self, Handle, Handler};
use russh::keys::{self, HashAlg, PrivateKeyWithHashAlg, PublicKeyOrCertificate};
use russh::ChannelMsg;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tokio::io::copy_bidirectional;
use tokio::net::TcpListener;
use tokio::sync::watch;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SshConnectRequest {
    pub host: String,
    pub port: Option<u16>,
    pub username: Option<String>,
    pub auth_type: Option<String>,
    pub password: Option<String>,
    pub key_path: Option<String>,
    pub remote_port: Option<u16>,
    pub token: Option<String>,
    pub auto_bootstrap: Option<bool>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SshTunnelInfo {
    pub local_endpoint: String,
    pub token: String,
    pub host: String,
    pub port: u16,
    pub username: String,
    pub remote_port: u16,
    pub fingerprint: String,
    pub bootstrapped: bool,
}

struct ActiveSshTunnel {
    info: SshTunnelInfo,
    shutdown_tx: watch::Sender<bool>,
}

#[derive(Clone, Default)]
pub struct SshTunnelState {
    active: Arc<Mutex<Option<ActiveSshTunnel>>>,
}

impl SshTunnelState {
    pub fn disconnect(&self) {
        if let Ok(mut guard) = self.active.lock() {
            if let Some(tunnel) = guard.take() {
                let _ = tunnel.shutdown_tx.send(true);
            }
        }
    }

    pub fn current_info(&self) -> Option<SshTunnelInfo> {
        self.active
            .lock()
            .ok()
            .and_then(|guard| guard.as_ref().map(|t| t.info.clone()))
    }
}

struct ClientHandler {
    fingerprint: Arc<Mutex<Option<String>>>,
}

impl Handler for ClientHandler {
    type Error = russh::Error;

    async fn check_server_key(
        &mut self,
        server_public_key: &PublicKeyOrCertificate,
    ) -> Result<bool, Self::Error> {
        let fp = server_public_key
            .public_key()
            .fingerprint(HashAlg::Sha256)
            .to_string();
        if let Ok(mut guard) = self.fingerprint.lock() {
            *guard = Some(fp);
        }
        Ok(true)
    }
}

fn validate_host(raw: &str) -> Result<String, String> {
    let host = raw.trim();
    if host.is_empty() {
        return Err("请输入远程服务器 IP 或域名。".into());
    }
    if host.len() > 255
        || host.chars().any(|c| {
            c.is_whitespace()
                || matches!(
                    c,
                    ';' | '&' | '|' | '$' | '`' | '\'' | '"' | '\\' | '<' | '>' | '\n' | '\r'
                )
        })
    {
        return Err("服务器地址格式无效。".into());
    }
    Ok(host.to_string())
}

fn resolve_default_key_path(explicit: Option<&str>) -> Result<PathBuf, String> {
    if let Some(raw) = explicit {
        let trimmed = raw.trim();
        if !trimmed.is_empty() {
            let expanded = if let Some(rest) = trimmed.strip_prefix("~/") {
                home_dir()
                    .map(|h| h.join(rest))
                    .unwrap_or_else(|| PathBuf::from(trimmed))
            } else {
                PathBuf::from(trimmed)
            };
            if expanded.is_file() {
                return Ok(expanded);
            }
            return Err(format!("找不到指定的私钥文件：{}", expanded.display()));
        }
    }

    let Some(home) = home_dir() else {
        return Err("无法定位本机用户目录，请手动填写私钥文件路径。".into());
    };
    for name in ["id_ed25519", "id_ecdsa", "id_rsa"] {
        let candidate = home.join(".ssh").join(name);
        if candidate.is_file() {
            return Ok(candidate);
        }
    }
    Err("未在 ~/.ssh 目录找到默认私钥（id_ed25519 / id_rsa），请填写私钥路径或改用密码登录。".into())
}

fn home_dir() -> Option<PathBuf> {
    std::env::var_os("HOME")
        .or_else(|| std::env::var_os("USERPROFILE"))
        .map(PathBuf::from)
}

async fn run_remote_command(
    session: &Handle<ClientHandler>,
    cmd: &str,
    timeout: Duration,
) -> Result<(u32, String, String), String> {
    let mut channel = session
        .channel_open_session()
        .await
        .map_err(|e| format!("无法打开 SSH 会话通道：{e}"))?;

    channel
        .exec(true, cmd)
        .await
        .map_err(|e| format!("执行远端命令失败：{e}"))?;

    let mut stdout = Vec::new();
    let mut stderr = Vec::new();
    let mut exit_code: u32 = 0;

    let read_future = async {
        while let Some(msg) = channel.wait().await {
            match msg {
                ChannelMsg::Data { data } => stdout.extend_from_slice(&data),
                ChannelMsg::ExtendedData { data, ext } => {
                    if ext == 1 {
                        stderr.extend_from_slice(&data);
                    }
                }
                ChannelMsg::ExitStatus { exit_status } => {
                    exit_code = exit_status;
                }
                ChannelMsg::Close | ChannelMsg::Eof => break,
                _ => {}
            }
        }
    };

    tokio::time::timeout(timeout, read_future)
        .await
        .map_err(|_| "远端部署或检测超时，请检查服务器网络或手动查看日志 /tmp/naiwahashkey-worker.log。".to_string())?;

    Ok((
        exit_code,
        String::from_utf8_lossy(&stdout).to_string(),
        String::from_utf8_lossy(&stderr).to_string(),
    ))
}

fn build_bootstrap_script(remote_port: u16, provided_token: Option<&str>, allow_install: bool) -> String {
    let safe_token = provided_token
        .map(str::trim)
        .filter(|t| {
            !t.is_empty()
                && t.len() <= 128
                && t.chars()
                    .all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.'))
        })
        .unwrap_or("");

    let install_flag = if allow_install { "1" } else { "0" };

    format!(
        r#"bash -lc '
set -euo pipefail
PORT={port}
INSTALL_DIR="$HOME/.local/share/naiwahashkey-worker"
TOKEN_FILE="$INSTALL_DIR/token"
PROVIDED_TOKEN="{token}"
ALLOW_INSTALL="{allow_install}"

check_health() {{
  local tok="$1"
  [ -n "$tok" ] || return 1
  curl -fsS --max-time 2 -H "Authorization: Bearer $tok" "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1
}}

if [ -n "$PROVIDED_TOKEN" ] && check_health "$PROVIDED_TOKEN"; then
  echo "NWK_STATUS:EXISTING"
  echo "NWK_TOKEN:$PROVIDED_TOKEN"
  exit 0
fi

if [ -f "$TOKEN_FILE" ]; then
  SAVED_TOK="$(tr -d "\r\n" < "$TOKEN_FILE" || true)"
  if check_health "$SAVED_TOK"; then
    echo "NWK_STATUS:EXISTING"
    echo "NWK_TOKEN:$SAVED_TOK"
    exit 0
  fi
fi

if [ "$ALLOW_INSTALL" != "1" ]; then
  echo "NWK_ERR:NOT_RUNNING"
  exit 2
fi

if [ ! -x "$INSTALL_DIR/remote-worker/start.sh" ] || [ ! -f "$INSTALL_DIR/remote-worker/naiwahashkey-worker.mjs" ]; then
  curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --no-start
fi

mkdir -p "$INSTALL_DIR"
if [ -n "$PROVIDED_TOKEN" ]; then
  TOK="$PROVIDED_TOKEN"
elif [ -f "$TOKEN_FILE" ] && [ -s "$TOKEN_FILE" ]; then
  TOK="$(tr -d "\r\n" < "$TOKEN_FILE")"
else
  if command -v openssl >/dev/null 2>&1; then
    TOK="nwk_$(openssl rand -hex 24)"
  else
    TOK="$(node -e "console.log(\"nwk_\" + require(\"node:crypto\").randomBytes(24).toString(\"hex\"))")"
  fi
fi
umask 077
printf "%s\n" "$TOK" > "$TOKEN_FILE"

HC_BIN="hashcat"
if [ -x "$INSTALL_DIR/bin/hashcat" ]; then
  HC_BIN="$INSTALL_DIR/bin/hashcat"
fi

pkill -f "naiwahashkey-worker.mjs.*--port $PORT" 2>/dev/null || true
sleep 0.3
NAIWAHASHKEY_TOKEN="$TOK" nohup bash "$INSTALL_DIR/remote-worker/start.sh" --port "$PORT" --host 127.0.0.1 --hashcat-bin "$HC_BIN" >/tmp/naiwahashkey-worker.log 2>&1 </dev/null &

for i in $(seq 1 30); do
  if check_health "$TOK"; then
    echo "NWK_STATUS:BOOTSTRAPPED"
    echo "NWK_TOKEN:$TOK"
    exit 0
  fi
  sleep 0.5
done

tail -n 12 /tmp/naiwahashkey-worker.log >&2 || true
exit 3
'"#,
        port = remote_port,
        token = safe_token,
        allow_install = install_flag
    )
}

pub async fn connect_ssh_tunnel(
    state: &SshTunnelState,
    req: SshConnectRequest,
) -> Result<SshTunnelInfo, String> {
    let host = validate_host(&req.host)?;
    let port = req.port.unwrap_or(22);
    if port == 0 {
        return Err("SSH 端口必须为 1–65535。".into());
    }
    let username = req
        .username
        .as_deref()
        .map(str::trim)
        .filter(|u| !u.is_empty())
        .unwrap_or("root")
        .to_string();
    let remote_port = req.remote_port.unwrap_or(8787);
    if remote_port == 0 {
        return Err("远端算力端口必须为 1–65535。".into());
    }
    let auth_type = req.auth_type.as_deref().unwrap_or("password");
    let auto_bootstrap = req.auto_bootstrap.unwrap_or(true);

    // Tear down any previous SSH tunnel first.
    state.disconnect();

    let mut ssh_config = client::Config::default();
    ssh_config.inactivity_timeout = Some(Duration::from_secs(600));
    ssh_config.keepalive_interval = Some(Duration::from_secs(20));
    ssh_config.keepalive_max = 3;

    let fingerprint_slot = Arc::new(Mutex::new(None));
    let handler = ClientHandler {
        fingerprint: fingerprint_slot.clone(),
    };

    let mut session = tokio::time::timeout(
        Duration::from_secs(15),
        client::connect(Arc::new(ssh_config), (host.as_str(), port), handler),
    )
    .await
    .map_err(|_| format!("连接 {host}:{port} 超时，请检查服务器 IP、SSH 端口及防火墙。"))?
    .map_err(|e| format!("无法建立 SSH 连接（{host}:{port}）：{e}"))?;

    if auth_type == "key" {
        let key_path = resolve_default_key_path(req.key_path.as_deref())?;
        let passphrase = req.password.as_deref().filter(|p| !p.is_empty());
        let key_pair = keys::load_secret_key(&key_path, passphrase)
            .map_err(|e| format!("读取私钥失败（{}）：{e}", key_path.display()))?;
        let hash_alg = session
            .best_supported_rsa_hash()
            .await
            .ok()
            .flatten()
            .flatten();
        let auth_res = session
            .authenticate_publickey(&username, PrivateKeyWithHashAlg::new(Arc::new(key_pair), hash_alg))
            .await
            .map_err(|e| format!("SSH 私钥认证失败：{e}"))?;
        if !auth_res.success() {
            return Err("SSH 私钥认证被服务器拒绝，请检查用户名与公钥配置。".into());
        }
    } else {
        let password = req.password.unwrap_or_default();
        if password.is_empty() {
            return Err("请输入 SSH 登录密码，或切换为私钥文件登录。".into());
        }
        let auth_res = session
            .authenticate_password(&username, &password)
            .await
            .map_err(|e| format!("SSH 密码认证失败：{e}"))?;
        if !auth_res.success() {
            // Fallback to keyboard-interactive for PAM-only SSH servers.
            let kbi = session
                .authenticate_keyboard_interactive_start(&username, None)
                .await;
            let mut kbi_ok = false;
            if let Ok(client::KeyboardInteractiveAuthResponse::InfoRequest { prompts, .. }) = kbi {
                let answers = vec![password.clone(); prompts.len()];
                if let Ok(client::KeyboardInteractiveAuthResponse::Success) = session
                    .authenticate_keyboard_interactive_respond(answers)
                    .await
                {
                    kbi_ok = true;
                }
            }
            if !kbi_ok {
                return Err("SSH 用户名或密码错误，请检查后重试。".into());
            }
        }
    }

    let mut resolved_token = req
        .token
        .as_deref()
        .map(str::trim)
        .unwrap_or("")
        .to_string();
    let mut bootstrapped = false;

    if auto_bootstrap || resolved_token.is_empty() {
        let script = build_bootstrap_script(
            remote_port,
            if resolved_token.is_empty() {
                None
            } else {
                Some(resolved_token.as_str())
            },
            auto_bootstrap,
        );
        let (code, stdout, stderr) =
            run_remote_command(&session, &script, Duration::from_secs(180)).await?;
        for line in stdout.lines() {
            if let Some(tok) = line.trim().strip_prefix("NWK_TOKEN:") {
                if !tok.trim().is_empty() {
                    resolved_token = tok.trim().to_string();
                }
            } else if line.trim() == "NWK_STATUS:BOOTSTRAPPED" {
                bootstrapped = true;
            }
        }
        if code != 0 || resolved_token.is_empty() {
            if stdout.contains("NWK_ERR:NOT_RUNNING") {
                return Err(format!(
                    "远端 {remote_port} 端口尚未启动算力服务。请勾选「自动安装并启动」或在服务器手动运行 start.sh。"
                ));
            }
            let detail = stderr.trim();
            return Err(if detail.is_empty() {
                format!("远端算力服务启动失败（exit={code}），请检查服务器网络与 Node/Hashcat 环境。")
            } else {
                format!("远端算力服务启动失败：{detail}")
            });
        }
    }

    let listener = TcpListener::bind("127.0.0.1:0")
        .await
        .map_err(|e| format!("无法绑定本机隧道端口：{e}"))?;
    let local_port = listener
        .local_addr()
        .map_err(|e| format!("无法获取本机隧道端口：{e}"))?
        .port();

    let (shutdown_tx, mut shutdown_rx) = watch::channel(false);
    let session = Arc::new(session);
    let forward_session = session.clone();

    tauri::async_runtime::spawn(async move {
        loop {
            tokio::select! {
                _ = shutdown_rx.changed() => {
                    if *shutdown_rx.borrow() {
                        break;
                    }
                }
                accept_res = listener.accept() => {
                    let Ok((mut inbound, peer_addr)) = accept_res else {
                        break;
                    };
                    let sess = forward_session.clone();
                    tauri::async_runtime::spawn(async move {
                        let Ok(channel) = sess
                            .channel_open_direct_tcpip(
                                "127.0.0.1",
                                u32::from(remote_port),
                                peer_addr.ip().to_string(),
                                u32::from(peer_addr.port()),
                            )
                            .await
                        else {
                            return;
                        };
                        let mut stream = channel.into_stream();
                        let _ = copy_bidirectional(&mut inbound, &mut stream).await;
                    });
                }
            }
        }
        let _ = session
            .disconnect(russh::Disconnect::ByApplication, "closed by client", "en")
            .await;
    });

    let fingerprint = fingerprint_slot
        .lock()
        .ok()
        .and_then(|g| g.clone())
        .unwrap_or_default();

    let info = SshTunnelInfo {
        local_endpoint: format!("http://127.0.0.1:{local_port}"),
        token: resolved_token,
        host,
        port,
        username,
        remote_port,
        fingerprint,
        bootstrapped,
    };

    if let Ok(mut guard) = state.active.lock() {
        *guard = Some(ActiveSshTunnel {
            info: info.clone(),
            shutdown_tx,
        });
    }

    Ok(info)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn validate_host_accepts_ip_and_domain_and_rejects_shell_chars() {
        assert_eq!(validate_host(" 1.2.3.4 ").unwrap(), "1.2.3.4");
        assert_eq!(
            validate_host("connect.bjb1.seetacloud.com").unwrap(),
            "connect.bjb1.seetacloud.com"
        );
        assert!(validate_host("").is_err());
        assert!(validate_host("1.2.3.4; rm -rf /").is_err());
        assert!(validate_host("host$(whoami)").is_err());
    }

    #[test]
    fn bootstrap_script_sanitizes_token_and_includes_port() {
        let script = build_bootstrap_script(8799, Some("nwk_abc123"), true);
        assert!(script.contains("PORT=8799"));
        assert!(script.contains("PROVIDED_TOKEN=\"nwk_abc123\""));
        assert!(script.contains("ALLOW_INSTALL=\"1\""));

        let bad_tok_script = build_bootstrap_script(8787, Some("bad;rm -rf /"), false);
        assert!(bad_tok_script.contains("PROVIDED_TOKEN=\"\""));
        assert!(bad_tok_script.contains("ALLOW_INSTALL=\"0\""));
    }
}
