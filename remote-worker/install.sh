#!/usr/bin/env bash
set -euo pipefail

# NaiwaHashKey Linux GPU Remote Worker — One-Command Installer & Launcher
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash
#   curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787

REPO="Naiwa-Studio/NaiwaHashKey"
# Pinned official Hashcat release (locked to avoid upstream layout/API breakage)
PINNED_HASHCAT_VERSION="8.1.0"
PINNED_HASHCAT_SHA256="876b8f03c980580a5293334476ddf9ebf5781c4f730c87373c1b4d44eeea97a0"

INSTALL_DIR="${NAIWAHASHKEY_INSTALL_DIR:-$HOME/.local/share/naiwahashkey-worker}"
RELEASE_TAG="${NAIWAHASHKEY_TAG:-latest}"
NO_START="0"
USE_SYSTEM_HASHCAT="0"
FORWARD_ARGS=()

usage() {
  cat <<'EOF'
NaiwaHashKey Linux GPU 远程算力一键安装与启动脚本

用法:
  curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash
  curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- [选项]

安装脚本选项:
  --install-dir <DIR>      安装目录（默认: ~/.local/share/naiwahashkey-worker）
  --tag <TAG>              指定 Release 标签（默认: latest，例如 v0.3.0）
  --use-system-hashcat     优先使用系统已安装的 hashcat（不下载锁定版 v8.1.0）
  --no-start               仅安装环境与算力端，暂不启动服务
  -h, --help               显示帮助

其余参数将直接透传给 remote-worker/start.sh:
  --port <PORT>            监听端口（默认: 8787）
  --host <HOST>            监听地址（默认: 127.0.0.1）
  --token <TOKEN>          自定义访问密钥（默认自动随机生成）
  --device-mode <MODE>     gpu | auto | cpu（默认: gpu）
  --workload <1-4>         Hashcat 负载档位（默认: 3）
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --install-dir) INSTALL_DIR="$2"; shift 2 ;;
    --tag) RELEASE_TAG="$2"; shift 2 ;;
    --use-system-hashcat) USE_SYSTEM_HASHCAT="1"; shift ;;
    --no-start) NO_START="1"; shift ;;
    -h|--help) usage; exit 0 ;;
    *) FORWARD_ARGS+=("$1"); shift ;;
  esac
done

log() {
  printf '[NaiwaHashKey] %s\n' "$*"
}

fail() {
  printf '[NaiwaHashKey] 错误：%s\n' "$*" >&2
  exit 1
}

run_root() {
  if [[ "$(id -u)" -eq 0 ]]; then
    "$@"
  elif command -v sudo >/dev/null 2>&1; then
    sudo "$@"
  else
    fail "需要 root 或 sudo 权限以自动安装系统依赖：$*"
  fi
}

APT_UPDATED="0"
apt_install() {
  if [[ "$APT_UPDATED" == "0" ]]; then
    run_root apt-get update -qq
    APT_UPDATED="1"
  fi
  run_root env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "$@"
}

ensure_base_tools() {
  local missing=()
  command -v curl >/dev/null 2>&1 || missing+=(curl)
  command -v tar >/dev/null 2>&1 || missing+=(tar)
  command -v 7z >/dev/null 2>&1 || missing+=(p7zip-full)

  if [[ "${#missing[@]}" -eq 0 ]]; then
    return 0
  fi

  log "安装基础工具：${missing[*]}"
  if command -v apt-get >/dev/null 2>&1; then
    apt_install ca-certificates "${missing[@]}"
  elif command -v dnf >/dev/null 2>&1; then
    local dnf_pkgs=()
    for pkg in "${missing[@]}"; do
      if [[ "$pkg" == "p7zip-full" ]]; then
        dnf_pkgs+=(p7zip p7zip-plugins)
      else
        dnf_pkgs+=("$pkg")
      fi
    done
    run_root dnf install -y -q ca-certificates "${dnf_pkgs[@]}"
  elif command -v yum >/dev/null 2>&1; then
    local yum_pkgs=()
    for pkg in "${missing[@]}"; do
      if [[ "$pkg" == "p7zip-full" ]]; then
        yum_pkgs+=(p7zip p7zip-plugins)
      else
        yum_pkgs+=("$pkg")
      fi
    done
    run_root yum install -y -q ca-certificates "${yum_pkgs[@]}"
  else
    fail "缺少必要工具（${missing[*]}），请先手动安装后重试。"
  fi
}

ensure_node() {
  if command -v node >/dev/null 2>&1; then
    local major
    major="$(node -p 'Number(process.versions.node.split(".")[0])' 2>/dev/null || echo 0)"
    if [[ "$major" -ge 18 ]]; then
      log "检测到 Node.js $(node -v)"
      return 0
    fi
    log "当前 Node.js 版本过低（$(node -v)），正在升级至 Node.js 20 LTS..."
  else
    log "未检测到 Node.js，正在自动安装 Node.js 20 LTS..."
  fi

  if command -v apt-get >/dev/null 2>&1; then
    apt_install ca-certificates curl gnupg
    curl -fsSL https://deb.nodesource.com/setup_20.x | run_root bash -
    run_root env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq nodejs
  elif command -v dnf >/dev/null 2>&1; then
    curl -fsSL https://rpm.nodesource.com/setup_20.x | run_root bash -
    run_root dnf install -y -q nodejs
  elif command -v yum >/dev/null 2>&1; then
    curl -fsSL https://rpm.nodesource.com/setup_20.x | run_root bash -
    run_root yum install -y -q nodejs
  else
    fail "无法自动安装 Node.js 18+，请先手动安装 Node.js 20 LTS 后重试。"
  fi

  local installed_major
  installed_major="$(node -p 'Number(process.versions.node.split(".")[0])' 2>/dev/null || echo 0)"
  if [[ "$installed_major" -lt 18 ]]; then
    fail "Node.js 安装后版本仍低于 18，请手动安装 Node.js 20 LTS。"
  fi
  log "Node.js $(node -v) 已就绪"
}

ensure_pinned_hashcat() {
  if [[ "$USE_SYSTEM_HASHCAT" == "1" ]] && command -v hashcat >/dev/null 2>&1; then
    HASHCAT_BIN="$(command -v hashcat)"
    log "使用系统 Hashcat：$HASHCAT_BIN"
    return 0
  fi

  local arch
  arch="$(uname -m)"
  local hc_dir="$INSTALL_DIR/hashcat-${PINNED_HASHCAT_VERSION}"
  local wrapper="$INSTALL_DIR/bin/hashcat"

  if [[ "$arch" == "x86_64" || "$arch" == "amd64" ]]; then
    if [[ -x "$hc_dir/hashcat.bin" && -x "$wrapper" ]]; then
      log "已安装锁定版 Hashcat v${PINNED_HASHCAT_VERSION}：$hc_dir"
      HASHCAT_BIN="$wrapper"
      return 0
    fi

    log "正在下载官方锁定版 Hashcat v${PINNED_HASHCAT_VERSION}（SHA-256 校验）..."
    local tmp_dir
    tmp_dir="$(mktemp -d)"
    local archive="$tmp_dir/hashcat-${PINNED_HASHCAT_VERSION}.7z"
    curl -fsSL -o "$archive" \
      "https://github.com/hashcat/hashcat/releases/download/v${PINNED_HASHCAT_VERSION}/hashcat-${PINNED_HASHCAT_VERSION}.7z"

    if command -v sha256sum >/dev/null 2>&1; then
      printf '%s  %s\n' "$PINNED_HASHCAT_SHA256" "$archive" | sha256sum -c - >/dev/null
    elif command -v shasum >/dev/null 2>&1; then
      printf '%s  %s\n' "$PINNED_HASHCAT_SHA256" "$archive" | shasum -a 256 -c - >/dev/null
    else
      rm -rf "$tmp_dir"
      fail "缺少 sha256sum / shasum，无法校验 Hashcat 压缩包完整性。"
    fi

    7z x -y "$archive" "-o$tmp_dir/extract" >/dev/null
    rm -rf "$hc_dir"
    mkdir -p "$INSTALL_DIR/bin"
    mv "$tmp_dir/extract/hashcat-${PINNED_HASHCAT_VERSION}" "$hc_dir"
    rm -rf "$tmp_dir"

    rm -f "$hc_dir/hashcat.exe" "$hc_dir"/hashcat-*.dll "$hc_dir"/libhashcat*.dylib "$hc_dir"/example*
    chmod +x "$hc_dir/hashcat.bin"

    cat > "$wrapper" <<EOF
#!/usr/bin/env bash
set -euo pipefail
HC_DIR="$hc_dir"
export LD_LIBRARY_PATH="\$HC_DIR:\${LD_LIBRARY_PATH:-}"
cd "\$HC_DIR"
exec "\$HC_DIR/hashcat.bin" "\$@"
EOF
    chmod +x "$wrapper"

    if "$wrapper" --version >/dev/null 2>&1; then
      log "锁定版 Hashcat 已就绪：$("$wrapper" --version | head -n 1)"
      HASHCAT_BIN="$wrapper"
      return 0
    fi

    log "警告：锁定版 Hashcat v${PINNED_HASHCAT_VERSION} 二进制在当前系统 glibc 下无法直接运行，尝试回退系统 hashcat..."
  fi

  if command -v hashcat >/dev/null 2>&1; then
    HASHCAT_BIN="$(command -v hashcat)"
    log "使用系统 Hashcat：$HASHCAT_BIN"
    return 0
  fi

  if command -v apt-get >/dev/null 2>&1; then
    log "正在通过 apt-get 安装系统 hashcat..."
    apt_install hashcat
    HASHCAT_BIN="$(command -v hashcat)"
    return 0
  fi

  fail "未能安装可用的 Hashcat，请手动安装 hashcat 后重试。"
}

download_remote_worker() {
  mkdir -p "$INSTALL_DIR/remote-worker"
  local tmp_dir
  tmp_dir="$(mktemp -d)"

  local resolved_tag="$RELEASE_TAG"
  if [[ "$resolved_tag" == "latest" ]]; then
    resolved_tag="$(curl -fsSL "https://api.github.com/repos/${REPO}/releases/latest" \
      | node -e 'const d = JSON.parse(require("node:fs").readFileSync(0,"utf8")); console.log(d.tag_name || "");' 2>/dev/null || true)"
  fi

  if [[ -n "$resolved_tag" ]]; then
    local tarball_url="https://github.com/${REPO}/releases/download/${resolved_tag}/naiwahashkey-remote-worker-${resolved_tag}.tar.gz"
    log "正在下载远程算力端（${resolved_tag}）..."
    if curl -fsSL -o "$tmp_dir/worker.tar.gz" "$tarball_url" 2>/dev/null; then
      tar -xzf "$tmp_dir/worker.tar.gz" -C "$INSTALL_DIR"
      chmod +x "$INSTALL_DIR/remote-worker/start.sh"
      rm -rf "$tmp_dir"
      return 0
    fi
  fi

  log "正在从 main 分支获取远程算力端文件..."
  curl -fsSL -o "$INSTALL_DIR/remote-worker/start.sh" \
    "https://raw.githubusercontent.com/${REPO}/main/remote-worker/start.sh"
  curl -fsSL -o "$INSTALL_DIR/remote-worker/naiwahashkey-worker.mjs" \
    "https://raw.githubusercontent.com/${REPO}/main/remote-worker/naiwahashkey-worker.mjs"
  chmod +x "$INSTALL_DIR/remote-worker/start.sh"
  rm -rf "$tmp_dir"
}

if [[ "$(uname -s)" != "Linux" ]]; then
  fail "此一键安装脚本仅支持 Linux GPU 服务器（当前系统：$(uname -s)）。"
fi

ensure_base_tools
ensure_node
HASHCAT_BIN="hashcat"
ensure_pinned_hashcat
download_remote_worker

log "安装完成！目录：$INSTALL_DIR"
log "下次快速重启命令："
log "  bash \"$INSTALL_DIR/remote-worker/start.sh\" --hashcat-bin \"$HASHCAT_BIN\" --port 8787"

if [[ "$NO_START" == "1" ]]; then
  exit 0
fi

exec bash "$INSTALL_DIR/remote-worker/start.sh" --hashcat-bin "$HASHCAT_BIN" "${FORWARD_ARGS[@]}"
