<div align="center">

<img src="public/logo.png" alt="NaiwaHashKey Logo" width="112" />

# NaiwaHashKey

**压缩包密码忘了？这个免费小工具帮你找回来。**

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-v0.3.0-111827.svg)](CHANGELOG.md)
[![npm](https://img.shields.io/npm/v/naiwahashkey-mcp.svg?label=naiwahashkey-mcp)](https://www.npmjs.com/package/naiwahashkey-mcp)

[English](README.md) · 简体中文 · [Português](README.pt.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [Español](README.es.md)

</div>

---

## 这是个什么东西？

NaiwaHashKey 是一个免费开源小工具，专门用来找回**你自己**的 **ZIP**、**RAR**、**7z** 压缩包忘记的密码。

- 全程在**你自己的电脑上**运行，不联网上传任何东西。
- 不用注册账号，不收费，没有广告。
- 永久免费。

⚠️ 只能用来找回你自己拥有、或者已经获得授权能打开的文件密码。

## 怎么安装（3 步）

1. 打开 **[Releases 下载页](https://github.com/Naiwa-Studio/NaiwaHashKey/releases)**。
2. 根据自己的电脑系统，下载对应的文件（看下面的表）。
3. 打开下载的文件，像装其他软件一样装上就行。

| 你的电脑是 | 下载哪个文件 | 说明 |
|---|---|---|
| **Windows**（大部分人选这个） | `NaiwaHashKey_*_x64-setup.exe` | 直接运行即可，该有的都打包好了 |
| Mac（Apple 芯片：M1/M2/M3/M4） | `*_aarch64.dmg` | 能装，但看下面"Mac 用户须知" |
| Mac（Intel） | `*_x64.dmg` | 能装，但看下面"Mac 用户须知" |
| Linux（Ubuntu / Debian） | `*_amd64.deb` | 双击安装，或命令行 `sudo apt install ./NaiwaHashKey_*_amd64.deb` |

不知道选哪个？**如果你用的是 Windows，直接下载表格第一行那个就行**，不用再配置任何东西。

### 怎么用

1. 打开 NaiwaHashKey。
2. 把被锁住的 ZIP / RAR / 7z 文件拖进窗口。
3. 选一种找密码的方式——比如"字典攻击"（用你自己想到的那些密码去试），或者"掩码攻击" / "暴力枚举"（让程序自动尝试各种组合）。
4. 点**开始**，然后等结果。如果找到密码，会直接显示在屏幕上——整个过程不会把任何东西传出你的电脑。

### Mac 用户须知

这个工具底层用来破解密码的引擎（Hashcat）官方没有出 Mac 版本。所以在 Mac 上，NaiwaHashKey 能正常打开和检查你的压缩包，但要真正用显卡全速尝试密码，得连一台**带显卡的 Linux 电脑**——可以是你自己的另一台电脑、朋友的电脑，或者租个便宜的云 GPU。具体怎么连，看下面"展开查看更多"里的一行命令。

## 让 AI 帮你搞定（一条命令）

如果你平时用 **Claude Code** 或 **Codex CLI** 这类 AI 编程助手，可以直接让 AI 帮你打开压缩包、找密码——都不用打开 NaiwaHashKey 这个软件。在终端里复制粘贴下面这行，回车就行：

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest
```

把 `/path/to/your/files` 换成你那个压缩包所在的文件夹路径。这就是全部配置步骤——不用手动下载，也不用自己编译。接下来直接跟 AI 说类似这样的话：

> "帮我找回下载文件夹里 `backup.zip` 这个压缩包的密码。"

默认情况下 AI 只会在你自己电脑的 CPU 上做有限次数的安全尝试。如果你还想让它用真正的 GPU（快很多），展开看下面的"进阶内容"。

<details>
<summary><b>进阶内容：完整功能列表、GPU 细节、远程算力节点搭建、源码构建、MCP 高级选项</b></summary>

### 已实现功能

- **压缩包格式**：支持 **ZIP**（ZipCrypto / WinZip AES-128/192/256 / ZIP64）、**RAR5**（Hashcat 模式 `13000`）与 **7z**（Hashcat 模式 `11600`，含加密文件名头）。采用按需字节切片读取，不将整包载入内存。
- **攻击模式**：字典、掩码（`?d`、`?l`、`?u`、`?s`、`?a` 与自定义字符集）、暴力枚举与规则变形（大小写、翻转、重复、数字/年份/符号后缀、Leet）。
- **破解引擎**：
  - **本机 GPU / CPU（桌面版）**：Tauri 桌面版自动发现系统 `PATH`、程序同级 `hashcat/` 目录或内置 sidecar 中的 `hashcat`（默认 GPU 模式 `-D 2 -w 3`，支持自动/CPU 回退及 `1–4` 负载档位）。
  - **浏览器离线引擎**：内置 Web Worker 本地校验，无需安装外部依赖即可使用。
  - **自建 Linux GPU 节点（SSH）**：开源零依赖算力端（`remote-worker/start.sh`），默认仅监听 `127.0.0.1` 配合 SSH 端口转发与随机 Bearer Token 鉴权；仅传输提取后的哈希与攻击参数，原压缩包始终留在本地。
- **哈希与命令导出**：复制或下载 `.hash` 文件，生成对应的 `hashcat`（`17200` / `17210` / `13600` / `13000` / `11600`）与 `john` 命令。
- **词表与历史控制**：支持导入 `.txt` 词表、粘贴文本、内置常见词表及线索组合生成；本地历史记录支持关闭明文保存与一键清空。
- **面向 AI Agent 的 MCP 服务**：基于 `stdio` 的本地 MCP Server，已发布为 npm 包 [`naiwahashkey-mcp`](https://www.npmjs.com/package/naiwahashkey-mcp)，支持一键安装（`claude mcp add` / `codex mcp add`）。默认是沙箱化的 CPU 引擎，也可选择调用本机 `hashcat` 或已连接的远程节点跑真实 GPU 任务（`detect_engine`、`engine: "cpu" | "gpu-local" | "gpu-remote"`），并由服务端强制 `--limit` 硬止损。
- **可选更新提醒**：只读检查公开 GitHub Releases，可在设置中随时关闭。

### 桌面版完整下载表

| 你的系统 | 下载 | Hashcat |
|---|---|---|
| **Windows（推荐）** | `NaiwaHashKey_*_x64-setup.exe` | 已内置，装完即用 |
| Windows（MSI） | `NaiwaHashKey_*_x64_en-US.msi` | 已内置 |
| Windows（绿色便携版 `.zip`） | `NaiwaHashKey_*_x64-portable.zip` | 不含，免安装解压即用，自行把 Hashcat 放进同级 `hashcat/` 目录 |
| macOS Apple 芯片 / Intel | `*_aarch64.dmg` / `*_x64.dmg` | 暂不支持本机运行（请用远程 GPU 节点） |
| Linux（Debian / Ubuntu） | `*_amd64.deb` | 已内置，装完即用* |
| Linux GPU 服务器 | `naiwahashkey-remote-worker-*.tar.gz` | 在服务器上安装 |

NaiwaHashKey 只依赖 **[Hashcat](https://hashcat.net/hashcat/)** 这一个外部程序（压缩包解析全部内置，不需要 7-Zip、John），GPU 加速还需要带 OpenCL / CUDA 的显卡驱动。启动时按顺序查找 Hashcat：内置 sidecar → 程序同级的 `hashcat/` 目录（内含 `hashcat.exe` / `hashcat`）→ 系统 `PATH`。

\* Linux 已内置官方 Hashcat 二进制，但 GPU 加速仍需系统已装好对应显卡的 OpenCL / CUDA 运行库（应用本身不打包显卡驱动），可用 `hashcat -I` 确认能列出设备。

**macOS**：Hashcat 官方发行版不提供 macOS 二进制，因此桌面应用无法在本机跑 GPU 破解，请改用下文的「自建 Linux GPU 节点（SSH）」（在**设置 → 远程 Linux GPU 节点**里配置）。如果你自己在 `PATH` 里装好了 Hashcat（比如自行编译），本机检测仍能自动找到并使用它。

**自行配置 Hashcat**（仅 `-portable.zip` 便携版 Windows 需要）：

- **Windows**：从 hashcat.net 下载官方包并用 7-Zip 解压，把**整个**文件夹重命名为 `hashcat`，放到 `NaiwaHashKey.exe` 同级目录（使 `hashcat\hashcat.exe` 存在），或把该文件夹加入 `PATH`。不要只拷贝 exe，它旁边的 `OpenCL`、`modules` 文件夹也必需。

重启应用后，引擎状态里能看到 Hashcat 版本号即配置成功。安装包未做代码签名，Windows 可能弹出 SmartScreen 提示（更多信息 → 仍要运行）。

### 自建 Linux GPU 节点（SSH）

在 Linux GPU 服务器上直接运行一键安装并启动脚本（自动检查并安装 Node.js、锁定版 Hashcat v8.1.0 并校验 SHA-256，拉取最新算力端并启动）：

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

若服务器已装好 `hashcat` 与 **Node.js 18+** 且已下载仓库/压缩包，也可直接运行：

```bash
bash remote-worker/start.sh --port 8787
```

在本地终端建立 SSH 端口转发：

```bash
ssh -N -L 8787:127.0.0.1:8787 user@your-linux-host
```

打开 **设置 → 远程 Linux GPU 节点**，填入 `8787`（或 `127.0.0.1:8787`）与终端输出的访问密钥即可连接。非本机回环地址强制要求 `https://`。设置页还会实时显示该远程节点的 GPU 温度/利用率与系统内存。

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

### MCP：手动配置与 GPU 选项

如果不想用 `claude mcp add` / `codex mcp add`，也可以手动配置：

```json
{
  "mcpServers": {
    "naiwahashkey": {
      "command": "npx",
      "args": ["-y", "naiwahashkey-mcp@latest"],
      "env": {
        "NAIWAHASHKEY_MCP_ROOT": "/path/to/archives"
      }
    }
  }
}
```

`crack` 工具默认使用沙箱化的 CPU 引擎（`engine: "cpu"`）。要使用真实 GPU 任务，可将 `engine` 设为 `"gpu-local"`（在本机运行 hashcat；若不在 `PATH` 中请同时设置 `NAIWAHASHKEY_MCP_HASHCAT_BIN`）或 `"gpu-remote"`（通过 `NAIWAHASHKEY_MCP_REMOTE_ENDPOINT` / `NAIWAHASHKEY_MCP_REMOTE_TOKEN` 转发到上文的「自建 Linux GPU 节点（SSH）」）。GPU 引擎要求提供 `max_attempts` 或候选空间本身有限。可先用 `detect_engine` 工具检测各引擎是否可用。

**开发者模式** —— 直接从源码运行而非使用已发布的包：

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

</details>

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
