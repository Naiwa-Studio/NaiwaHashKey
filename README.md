<div align="center">

<img src="public/logo.png" alt="NaiwaHashKey Logo" width="112" />

# NaiwaHashKey

**Open-source, local-first archive password recovery.**

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-v0.3.0-111827.svg)](CHANGELOG.md)

English · [简体中文](README.zh-CN.md)

</div>

---

NaiwaHashKey recovers passwords for encrypted **ZIP**, **RAR5**, and **7z** archives that you own or are authorized to access. All archive inspection and hash extraction happen locally by default, with no accounts, no cloud password pools, and no archive uploads.

## Features

- **Archive Formats**: ZIP (ZipCrypto, WinZip AES-128/192/256, ZIP64), RAR5 (Hashcat mode `13000`), and 7z (Hashcat mode `11600`, including encrypted headers). Archives are inspected via bounded byte slices rather than loaded whole into memory.
- **Attack Modes**: Dictionary, Mask (`?d`, `?l`, `?u`, `?s`, `?a`, custom charsets), Brute-force, and Rules (case transforms, reverse, duplicate, digit/year/symbol suffixes, leet).
- **Recovery Engines**:
  - **Local GPU / CPU (Desktop)**: Tauri desktop app automatically discovers `hashcat` from system `PATH`, a portable `hashcat/` folder next to the executable, or a bundled sidecar (defaults to GPU `-D 2 -w 3`, with configurable CPU fallback and workload levels `1–4`).
  - **Offline Browser Worker**: Built-in Web Worker engine works directly in the browser with no extra dependencies.
  - **Self-Hosted Linux GPU Worker (SSH)**: Optional zero-dependency Node.js worker (`remote-worker/start.sh`) bound to `127.0.0.1` over SSH port forwarding with random Bearer token authentication. Only extracted hash strings and attack parameters are sent; original archives stay local.
- **Hash & Command Export**: Copy or download `.hash` files and ready-to-run `hashcat` (`17200`, `17210`, `13600`, `13000`, `11600`) / `john` commands.
- **Wordlists & History Controls**: Import `.txt` wordlists, paste candidates, use built-in common wordlists, or generate clue combinations. Local history supports disabling plaintext storage and one-click clearing.
- **Offline MCP Server**: `stdio`-only MCP server (`npm run mcp`) exposing local hash extraction and recovery tools without opening a network port.
- **Optional Update Check**: Read-only check against public GitHub Releases (can be disabled in Settings).

## Installation & Usage

### Desktop App

Download an installer from [GitHub Releases](https://github.com/Naiwa-Studio/NaiwaHashKey/releases) (Windows `.exe` / `.msi`, macOS `.dmg`, Linux `.deb`).

- **Windows**: Official [Hashcat](https://hashcat.net/hashcat/) v8.1.0 (MIT) is bundled directly inside the Windows installer for zero-configuration local GPU acceleration (requires an up-to-date GPU driver).
- **macOS / Linux**: Install `hashcat` into your system `PATH` (or place a `hashcat/` directory alongside the desktop app) to enable local GPU acceleration.

### Self-Hosted Linux GPU Worker (SSH)

On a Linux machine with a GPU, `hashcat`, and **Node.js 18+**:

```bash
bash remote-worker/start.sh --port 8787
```

Forward the port from your local computer over SSH:

```bash
ssh -N -L 8787:127.0.0.1:8787 user@your-linux-host
```

Enter `8787` (or `127.0.0.1:8787`) and the generated Bearer token in **Settings → Remote Linux GPU Node**. Non-loopback endpoints require `https://`.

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

### Offline MCP Configuration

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
