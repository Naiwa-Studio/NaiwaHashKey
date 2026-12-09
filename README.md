<div align="center">

<img src="public/logo.png" alt="NaiwaHashKey Logo" width="112" />

# NaiwaHashKey

**Forgot the password to your own ZIP / RAR / 7z file? This free tool helps you get it back.**

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-v0.3.0-111827.svg)](CHANGELOG.md)
[![npm](https://img.shields.io/npm/v/naiwahashkey-mcp.svg?label=naiwahashkey-mcp)](https://www.npmjs.com/package/naiwahashkey-mcp)

English · [简体中文](README.zh-CN.md) · [Português](README.pt.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [Español](README.es.md)

</div>

---

## What is this?

NaiwaHashKey is a free, open-source tool that tries to recover ("crack") the password on an encrypted **ZIP**, **RAR**, or **7z** file — a file that's yours, but whose password you've forgotten.

- Everything runs **on your own computer**. Nothing is uploaded anywhere.
- No account, no sign-up, no subscription, no ads.
- 100% free, forever.

⚠️ Only use it on your own files, or files you have permission to open.

## Install it (3 steps)

1. Go to the **[Releases page](https://github.com/Naiwa-Studio/NaiwaHashKey/releases)**.
2. Download the right file for your computer (see table below).
3. Open the downloaded file and install it, like any other app.

| Your computer | Download this | Notes |
|---|---|---|
| **Windows** (most people) | `NaiwaHashKey_*_x64-setup.exe` | Just run it — everything needed is already inside |
| Mac (Apple Silicon: M1/M2/M3/M4) | `*_aarch64.dmg` | Works, but see "Mac users" note below |
| Mac (Intel) | `*_x64.dmg` | Works, but see "Mac users" note below |
| Linux (Ubuntu / Debian) | `*_amd64.deb` | Double-click to install, or `sudo apt install ./NaiwaHashKey_*_amd64.deb` |

Not sure which one? **If you're on Windows, just grab the first one in the table.** You're done — no extra setup needed.

### How to use it

1. Open NaiwaHashKey.
2. Drag your locked ZIP / RAR / 7z file into the window.
3. Pick a way to search for the password — for example "Dictionary" if you want to try your own guesses, or "Mask" / "Brute-force" to let it try combinations automatically.
4. Click **Start** and wait. If a password is found, it shows up on screen. Nothing ever leaves your computer.

### A note for Mac users

The password-cracking engine this app uses (Hashcat) doesn't have a Mac version. So on a Mac, NaiwaHashKey can still open and inspect your archive, but to actually search for the password at full (GPU) speed, you need to point it at **a Linux computer with a graphics card** — this can be your own PC, a friend's, or a cheap cloud GPU. See "Advanced" below for the one-line command that sets this up.

## Let an AI do it for you (one command)

If you use an AI coding assistant like **Claude Code** or **Codex CLI**, you can let it open archives and recover passwords for you directly in the terminal — no need to open the app at all. Just paste one of these lines and press enter:

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest
```

Replace `/path/to/your/files` with the folder that contains your locked archive. That's the entire setup — nothing to download by hand, nothing to build. Now just ask your AI assistant something like:

> "Try to recover the password for `backup.zip` in my Downloads folder."

By default this only runs safe, bounded attempts on your CPU. If you also want it to use a real GPU for much faster cracking (your own or a remote one), see "Advanced" below.

<details>
<summary><b>Advanced: full feature list, GPU details, remote worker setup, building from source, MCP options</b></summary>

### Features

- **Archive Formats**: ZIP (ZipCrypto, WinZip AES-128/192/256, ZIP64), RAR5 (Hashcat mode `13000`), and 7z (Hashcat mode `11600`, including encrypted headers). Archives are inspected via bounded byte slices rather than loaded whole into memory.
- **Attack Modes**: Dictionary, Mask (`?d`, `?l`, `?u`, `?s`, `?a`, custom charsets), Brute-force, and Rules (case transforms, reverse, duplicate, digit/year/symbol suffixes, leet).
- **Recovery Engines**:
  - **Local GPU / CPU (Desktop)**: Tauri desktop app automatically discovers `hashcat` from system `PATH`, a portable `hashcat/` folder next to the executable, or a bundled sidecar (defaults to GPU `-D 2 -w 3`, with configurable CPU fallback and workload levels `1–4`).
  - **Offline Browser Worker**: Built-in Web Worker engine works directly in the browser with no extra dependencies.
  - **Self-Hosted Linux GPU Worker (SSH)**: Optional zero-dependency Node.js worker (`remote-worker/start.sh`) bound to `127.0.0.1` over SSH port forwarding with random Bearer token authentication. Only extracted hash strings and attack parameters are sent; original archives stay local.
- **Hash & Command Export**: Copy or download `.hash` files and ready-to-run `hashcat` (`17200`, `17210`, `13600`, `13000`, `11600`) / `john` commands.
- **Wordlists & History Controls**: Import `.txt` wordlists, paste candidates, use built-in common wordlists, or generate clue combinations. Local history supports disabling plaintext storage and one-click clearing.
- **MCP Server for AI Agents**: `stdio`-only MCP server, installable via one command (`claude mcp add` / `codex mcp add`) as the [`naiwahashkey-mcp`](https://www.npmjs.com/package/naiwahashkey-mcp) npm package. Defaults to a sandboxed CPU engine; optionally runs real GPU jobs via local `hashcat` or a connected remote worker (`detect_engine`, `engine: "cpu" | "gpu-local" | "gpu-remote"`), with a hard `--limit` cap enforced server-side.
- **Optional Update Check**: Read-only check against public GitHub Releases (can be disabled in Settings).

### Desktop download table (full)

| Your system | Download | Hashcat |
|---|---|---|
| **Windows (recommended)** | `NaiwaHashKey_*_x64-setup.exe` | Bundled, works out of the box |
| Windows (MSI) | `NaiwaHashKey_*_x64_en-US.msi` | Bundled |
| Windows (portable `.zip`, bring your own Hashcat) | `NaiwaHashKey_*_x64-portable.zip` | Not included — extract anywhere and drop Hashcat into `hashcat/` |
| macOS Apple Silicon / Intel | `*_aarch64.dmg` / `*_x64.dmg` | Not available (use a remote GPU worker) |
| Linux (Debian / Ubuntu) | `*_amd64.deb` | Bundled, works out of the box* |
| Linux GPU server | `naiwahashkey-remote-worker-*.tar.gz` | Install on the server |

The only external program NaiwaHashKey uses is **[Hashcat](https://hashcat.net/hashcat/)** (archive parsing is built in; no 7-Zip or John needed). It also needs a working GPU driver with OpenCL/CUDA for GPU acceleration. On startup it looks for Hashcat in this order: bundled sidecar → a `hashcat/` folder next to the app (containing `hashcat.exe` / `hashcat`) → `hashcat` on the system `PATH`.

\* Linux bundles the official Hashcat binary, but GPU acceleration still needs your distro's OpenCL/CUDA runtime library for your card already installed (the app does not bundle GPU drivers); check with `hashcat -I`.

**macOS**: Hashcat's official releases do not ship a macOS binary, so the desktop app cannot run GPU cracking locally — use a **Self-Hosted Linux GPU Worker** instead (set it up under **Settings → Remote Linux GPU Node**). If you already have a Hashcat binary on your `PATH` yourself (e.g. a self-built one), the app will still detect and use it automatically.

**Setting up Hashcat yourself** (`-portable.zip` Windows build):

- **Windows**: download the official release from hashcat.net, extract it with 7-Zip, rename the **whole** folder to `hashcat` and put it next to `NaiwaHashKey.exe` (so `hashcat\hashcat.exe` exists), or add that folder to `PATH`. Don't copy only the `.exe`; it needs the `OpenCL` and `modules` folders beside it.

Restart the app; the detected Hashcat version shows in the engine status. Installers are not code-signed, so Windows SmartScreen may warn (More info → Run anyway).

### Self-Hosted Linux GPU Worker (SSH)

On a Linux GPU machine, run the one-command installer (automatically installs Node.js, pinned Hashcat v8.1.0 with SHA-256 verification, and starts the worker):

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

Or if you already cloned the repo (or extracted the tarball) on a machine with `hashcat` and **Node.js 18+**:

```bash
bash remote-worker/start.sh --port 8787
```

Forward the port from your local computer over SSH:

```bash
ssh -N -L 8787:127.0.0.1:8787 user@your-linux-host
```

Enter `8787` (or `127.0.0.1:8787`) and the generated Bearer token in **Settings → Remote Linux GPU Node**. Non-loopback endpoints require `https://`. The settings page also shows that remote node's live GPU temperature / utilization / system memory.

### Build from Source

Requires **Node.js 20+** for web builds (**Node.js 22+** to run tests, `worker`, or `mcp` directly from TypeScript) and **Rust >= 1.92** for desktop builds.

```bash
npm install
npm run dev           # Web app (http://localhost:1420)
npm test              # Run test suite
npm run build         # Production web build
npm run build:worker  # Bundle zero-dependency remote worker
npm run mcp           # Start offline stdio MCP server
```

Desktop bundle:

```bash
npx @tauri-apps/cli@2 build
```

### MCP: manual config and GPU options

Manual JSON configuration, if you'd rather not use `claude mcp add` / `codex mcp add`:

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

The `crack` tool defaults to a sandboxed CPU engine (`engine: "cpu"`). To use real GPU jobs, set `engine` to `"gpu-local"` (runs `hashcat` on this machine; also set `NAIWAHASHKEY_MCP_HASHCAT_BIN` if it is not on `PATH`) or `"gpu-remote"` (proxies to a [self-hosted Linux GPU worker](#self-hosted-linux-gpu-worker-ssh) via `NAIWAHASHKEY_MCP_REMOTE_ENDPOINT` / `NAIWAHASHKEY_MCP_REMOTE_TOKEN`). GPU engines require `max_attempts` or a bounded keyspace. Use the `detect_engine` tool to check availability first.

**Developer mode** — run from source instead of the published package:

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

## Privacy & Disclaimer

- Archives are processed locally and never uploaded.
- When using a self-hosted Linux GPU worker, only extracted hash strings and attack parameters are transmitted to your own machine.
- Optional update checks perform a read-only GET request to the public GitHub Releases API without sending local identifiers or file data.
- **Disclaimer**: NaiwaHashKey is solely for recovering passwords to encrypted archives **you own or have authorization to access**. Do not use it for unauthorized access. Users are solely responsible for compliance with applicable laws.

## Sponsorship

NaiwaHashKey is completely free and open source. Voluntary donations do not unlock or gate any features:

- Ko-fi: [ko-fi.com/naiwalol](https://ko-fi.com/naiwalol)
- Afdian: [ifdian.net/a/naiwalol](https://ifdian.net/a/naiwalol)

## License

[Apache-2.0](LICENSE)
