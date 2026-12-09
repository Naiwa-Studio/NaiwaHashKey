# naiwahashkey-mcp

MCP server for [NaiwaHashKey](https://github.com/Naiwa-Studio/NaiwaHashKey), a free and open-source archive password recovery tool. Lets an MCP-capable agent inspect encrypted ZIP/RAR5/7z archives and run bounded password-recovery jobs — on a built-in CPU sandbox, a local GPU via `hashcat`, or a remote GPU worker over HTTP.

## One-click install

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest
```

Or configure manually:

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

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `NAIWAHASHKEY_MCP_ROOT` | current working directory | Only archives inside this directory can be opened by `extract_hash` / `crack`. |
| `NAIWAHASHKEY_MCP_HASHCAT_BIN` | `hashcat` | Path to the `hashcat` executable used by the `gpu-local` engine. |
| `NAIWAHASHKEY_MCP_REMOTE_ENDPOINT` | unset | Base URL of a [NaiwaHashKey remote GPU worker](https://github.com/Naiwa-Studio/NaiwaHashKey#self-hosted-linux-gpu-worker-ssh), required for the `gpu-remote` engine. |
| `NAIWAHASHKEY_MCP_REMOTE_TOKEN` | unset | Bearer token for the remote worker. Kept out of tool-call arguments so it never appears in agent logs. |

## Tools

- `extract_hash` — inspect a local archive and extract its hashcat-compatible hash.
- `crack` — start a bounded recovery job. `attack_mode`: `dictionary` / `mask` / `bruteforce` / `rules`. `engine`: `cpu` (default, sandboxed JS), `gpu-local` (real `hashcat` on this machine), or `gpu-remote` (proxied to the configured remote worker). GPU engines require `max_attempts` or a bounded keyspace, enforced server-side via hashcat `--limit`.
- `get_job` / `cancel_job` — poll or cancel a job, engine-agnostic.
- `list_history` — recent job history across all engines.
- `list_wordlists` — built-in wordlists available to `dictionary` attacks.
- `detect_engine` — check which engines (`cpu` / `gpu-local` / `gpu-remote`) are currently available.

## Developer mode

To run from source instead of the published package:

```bash
git clone https://github.com/Naiwa-Studio/NaiwaHashKey.git
cd NaiwaHashKey && npm ci
NAIWAHASHKEY_MCP_ROOT=/path/to/archives node src/mcp/server.ts
```

## License

[Apache-2.0](LICENSE)
