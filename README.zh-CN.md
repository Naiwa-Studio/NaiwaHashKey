<div align="center">

<img src="public/logo.png" alt="NaiwaHashKey Logo" width="112" />

# NaiwaHashKey

**开源、本地优先的压缩包密码找回工具**

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-v0.3.0-111827.svg)](CHANGELOG.md)

[English](README.md) · 简体中文

</div>

---

NaiwaHashKey 用于找回**你本人拥有或已获授权**的 **ZIP**、**RAR5**、**7z** 加密压缩包密码。默认全程在本地离线完成解析与哈希提取，不上传原压缩包，无账号体系，无云端密码池。

## 已实现功能

- **压缩包格式**：支持 **ZIP**（ZipCrypto / WinZip AES-128/192/256 / ZIP64）、**RAR5**（Hashcat 模式 `13000`）与 **7z**（Hashcat 模式 `11600`，含加密文件名头）。采用按需字节切片读取，不将整包载入内存。
- **攻击模式**：字典、掩码（`?d`、`?l`、`?u`、`?s`、`?a` 与自定义字符集）、暴力枚举与规则变形（大小写、翻转、重复、数字/年份/符号后缀、Leet）。
- **破解引擎**：
  - **本机 GPU / CPU（桌面版）**：Tauri 桌面版自动发现系统 `PATH`、程序同级 `hashcat/` 目录或内置 sidecar 中的 `hashcat`（默认 GPU 模式 `-D 2 -w 3`，支持自动/CPU 回退及 `1–4` 负载档位）。
  - **浏览器离线引擎**：内置 Web Worker 本地校验，无需安装外部依赖即可使用。
  - **自建 Linux GPU 节点（SSH）**：开源零依赖算力端（`remote-worker/start.sh`），默认仅监听 `127.0.0.1` 配合 SSH 端口转发与随机 Bearer Token 鉴权；仅传输提取后的哈希与攻击参数，原压缩包始终留在本地。
- **哈希与命令导出**：复制或下载 `.hash` 文件，生成对应的 `hashcat`（`17200` / `17210` / `13600` / `13000` / `11600`）与 `john` 命令。
- **词表与历史控制**：支持导入 `.txt` 词表、粘贴文本、内置常见词表及线索组合生成；本地历史记录支持关闭明文保存与一键清空。
- **离线 MCP 服务**：基于 `stdio` 的本地 MCP Server（`npm run mcp`），不监听任何网络端口。
- **可选更新提醒**：只读检查公开 GitHub Releases，可在设置中随时关闭。

## 安装与使用

### 桌面版

前往 [GitHub Releases](https://github.com/Naiwa-Studio/NaiwaHashKey/releases) 下载对应平台安装包（Windows `.exe` / `.msi`、macOS `.dmg`、Linux `.deb`）。

- **Windows**：官方安装包已内置 [Hashcat](https://hashcat.net/hashcat/) v8.1.0（MIT 协议），安装后零配置即可启用本机 GPU 加速（需本机具备正常的显卡驱动）。
- **macOS / Linux**：将 `hashcat` 安装到系统 `PATH`（或将 `hashcat/` 目录放在桌面程序旁）即可自动启用本机 GPU 加速。

### 自建 Linux GPU 节点（SSH）

在装有 GPU、`hashcat` 与 **Node.js 18+** 的 Linux 机器上运行：

```bash
bash remote-worker/start.sh --port 8787
```

在本地终端建立 SSH 端口转发：

```bash
ssh -N -L 8787:127.0.0.1:8787 user@your-linux-host
```

打开 **设置 → 远程 Linux GPU 节点**，填入 `8787`（或 `127.0.0.1:8787`）与终端输出的访问密钥即可连接。非本机回环地址强制要求 `https://`。

### 从源码构建

Web 构建需要 **Node.js 20+**（直接运行测试、`worker` 或 `mcp` 需要 **Node.js 22+**）；桌面打包需要 **Rust >= 1.92**。

```bash
npm install
npm run dev           # 启动 Web 开发版（http://localhost:1420）
npm test              # 运行测试
npm run build         # 构建 Web 生产包
npm run build:worker  # 打包零依赖远程算力端
npm run mcp           # 启动离线 stdio MCP 服务
```

构建桌面安装包：

```bash
npx @tauri-apps/cli@2 build
```

### 离线 MCP 配置

```json
{
  "mcpServers": {
    "naiwahashkey": {
      "command": "node",
      "args": ["src/mcp/server.ts"],
      "env": {
        "NAIWAHASHKEY_MCP_ROOT": "/path/to/archives"
      }
    }
  }
}
```

## 隐私与免责声明

- 原压缩包仅在本地处理，不上传至任何第三方服务器。
- 使用自建 Linux GPU 节点时，仅向你自己控制的节点发送提取后的哈希字符串与攻击参数。
- 可选的版本检查仅向公开 GitHub Releases API 发起只读请求，不发送任何本机标识或文件数据。
- **免责声明**：NaiwaHashKey 仅供找回**你本人拥有或已获授权**的加密文件密码。请勿用于未经授权访问他人数据，使用者须自行承担其行为的全部法律责任。

## 赞助支持

NaiwaHashKey 永久免费开源。赞助纯属自愿，不绑定任何功能：

- 爱发电：[ifdian.net/a/naiwalol](https://ifdian.net/a/naiwalol)
- Ko-fi：[ko-fi.com/naiwalol](https://ko-fi.com/naiwalol)

## 开源协议

[Apache-2.0](LICENSE)
