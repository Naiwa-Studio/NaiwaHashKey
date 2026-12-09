#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

HOST="${NAIWAHASHKEY_HOST:-127.0.0.1}"
PORT="${NAIWAHASHKEY_PORT:-8787}"
TOKEN="${NAIWAHASHKEY_TOKEN:-}"
DEVICE_MODE="${NAIWAHASHKEY_DEVICE_MODE:-gpu}"
WORKLOAD="${NAIWAHASHKEY_WORKLOAD:-3}"
HASHCAT_BIN="${NAIWAHASHKEY_HASHCAT_BIN:-hashcat}"
INSTALL_DEPS="0"

usage() {
  cat <<'EOF'
NaiwaHashKey Linux GPU 远程算力一键启动脚本

用法:
  bash remote-worker/start.sh [选项]

选项:
  --port <PORT>            监听端口（默认: 8787）
  --host <HOST>            监听地址（默认: 127.0.0.1，推荐配合 SSH 端口转发）
  --token <TOKEN>          自定义访问密钥（默认自动生成随机 nwk_... 密钥）
  --device-mode <MODE>     gpu | auto | cpu（默认: gpu，强制 GPU 加速 -D 2）
  --workload <1-4>         Hashcat 负载档位（默认: 3，高性能）
  --hashcat-bin <PATH>     Hashcat 可执行文件路径（默认: hashcat）
  --install-deps           若缺少 hashcat，尝试使用 apt-get 自动安装（Debian/Ubuntu）
  -h, --help               显示帮助
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --port) PORT="$2"; shift 2 ;;
    --host) HOST="$2"; shift 2 ;;
    --token) TOKEN="$2"; shift 2 ;;
    --device-mode) DEVICE_MODE="$2"; shift 2 ;;
    --workload) WORKLOAD="$2"; shift 2 ;;
    --hashcat-bin) HASHCAT_BIN="$2"; shift 2 ;;
    --install-deps) INSTALL_DEPS="1"; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "未知参数: $1" >&2; usage; exit 1 ;;
  esac
done

echo "[NaiwaHashKey] 正在检查 Linux GPU 环境..."

if command -v nvidia-smi >/dev/null 2>&1; then
  echo "[NaiwaHashKey] 检测到 NVIDIA GPU:"
  nvidia-smi --query-gpu=index,name,driver_version,memory.total --format=csv,noheader 2>/dev/null | sed 's/^/  - /' || true
else
  echo "[NaiwaHashKey] 未找到 nvidia-smi（若为 AMD/OpenCL 显卡或纯 CPU 测试机可继续）"
fi

if ! command -v node >/dev/null 2>&1; then
  echo "[NaiwaHashKey] 错误：未检测到 Node.js（需要 Node.js 18+）。" >&2
  echo "  请先安装 Node.js 18+，例如：curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs" >&2
  exit 1
fi

NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
if [[ "$NODE_MAJOR" -lt 18 ]]; then
  echo "[NaiwaHashKey] 错误：当前 Node.js 版本过低（v$(node -v)），需要 Node.js 18+。" >&2
  exit 1
fi

if ! command -v "$HASHCAT_BIN" >/dev/null 2>&1; then
  if [[ "$INSTALL_DEPS" == "1" ]] && command -v apt-get >/dev/null 2>&1; then
    echo "[NaiwaHashKey] 未检测到 hashcat，正在通过 apt-get 安装..."
    if [[ "$(id -u)" -eq 0 ]]; then
      apt-get update && apt-get install -y hashcat
    elif command -v sudo >/dev/null 2>&1; then
      sudo apt-get update && sudo apt-get install -y hashcat
    else
      echo "[NaiwaHashKey] 缺少 root/sudo 权限，无法自动安装 hashcat。" >&2
      exit 1
    fi
  else
    echo "[NaiwaHashKey] 错误：未检测到 $HASHCAT_BIN。" >&2
    echo "  Debian/Ubuntu 可执行：sudo apt-get update && sudo apt-get install -y hashcat" >&2
    echo "  或重新运行本脚本并附加 --install-deps 参数。" >&2
    exit 1
  fi
fi

if [[ -z "$TOKEN" ]]; then
  if command -v openssl >/dev/null 2>&1; then
    TOKEN="nwk_$(openssl rand -hex 24)"
  else
    TOKEN="$(node -e 'console.log("nwk_" + require("node:crypto").randomBytes(24).toString("hex"))')"
  fi
fi

WORKER_ENTRY="$SCRIPT_DIR/naiwahashkey-worker.mjs"
if [[ ! -f "$WORKER_ENTRY" ]]; then
  if [[ -f "$REPO_ROOT/src/remote/worker.ts" ]] && [[ "$NODE_MAJOR" -ge 22 ]]; then
    WORKER_ENTRY="$REPO_ROOT/src/remote/worker.ts"
  else
    echo "[NaiwaHashKey] 错误：未找到预构建算力端 $WORKER_ENTRY（Node.js 18-21 需先运行 npm run build:worker 构建 .mjs 产物）。" >&2
    exit 1
  fi
fi

# Pass bearer token through environment variable rather than argv to avoid /proc/<pid>/cmdline exposure.
export NAIWAHASHKEY_TOKEN="$TOKEN"

exec node "$WORKER_ENTRY" \
  --host "$HOST" \
  --port "$PORT" \
  --device-mode "$DEVICE_MODE" \
  --workload "$WORKLOAD" \
  --hashcat-bin "$HASHCAT_BIN"
