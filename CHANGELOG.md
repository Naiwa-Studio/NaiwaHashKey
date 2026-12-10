# Changelog

All notable user-facing changes to NaiwaHashKey are documented in this file.

## [Unreleased]

## [0.4.1] - 2026-12-10

### Changed
- Redesigned the desktop & web UI in the clean `shadcn-admin` style: high-contrast monochrome Slate/Zinc Light & Dark themes, refined borders, tight radii, and flat card hierarchy.
- Upgraded the navigation shell with a grouped collapsible sidebar (240px expanded / 60px icon rail) and a sticky top header featuring breadcrumbs, quick `⌘K` command search, engine status badge, and theme switcher.
- Refreshed History and Wordlist management pages to match `shadcn-admin`'s `/users` data table layout with compact search, dashed-border facet filter chips with live counts, bordered status/password badges, and footer summaries.

### Added
- Bundled official Hashcat binary inside the Linux `.deb` release build (same download/verify pipeline as Windows), so Linux now works out of the box like Windows.
- Mask attack custom charset slots `?3`/`?4` (hashcat-compatible, in addition to the existing `?1`/`?2`), for fully arbitrary per-position character sets.
- `detect_engine` MCP tool and a new `engine` parameter (`cpu` / `gpu-local` / `gpu-remote`) on the `crack` MCP tool, letting AI agents run real GPU-accelerated Hashcat jobs (local or via a configured remote worker) instead of only the CPU sandbox.
- Published `naiwahashkey-mcp` as an npm package with one-command install (`claude mcp add` / `codex mcp add` with `npx -y naiwahashkey-mcp@latest`).
- Remote worker `/api/vitals` endpoint and a live GPU temperature/utilization/system-memory ring display in Settings for connected remote GPU nodes.
- Weekly automated check for new upstream Hashcat releases, opening a PR to bump the bundled version when one is found.
- Portuguese, Japanese, Russian, and Spanish README translations (`README.pt.md`, `README.ja.md`, `README.ru.md`, `README.es.md`), alongside the existing English and Chinese versions.

### Changed
- macOS no longer guides users toward a local Hashcat install; the app now points to the remote Linux GPU worker instead (official Hashcat releases ship no macOS binary).
- Rewrote the README (all 6 languages) for first-time users: a short plain-language intro, a 3-step install guide, and a one-command MCP setup section up top, with the full technical reference moved into a collapsible "Advanced" section.
- Release notes are now a collapsible, per-language section for each of the 6 supported languages, with simplified beginner-friendly wording.

## [0.3.0] - 2026-12-09

### Added
- Default GPU acceleration (`-D 2 -w 3`) for local Hashcat and remote Linux GPU workers, with configurable CPU fallback and workload profiles (`1–4`).
- Bundled official Hashcat v8.1.0 (MIT) inside Windows release installers, plus automatic local Hashcat detection from app resources, portable `hashcat/` directory, or system `PATH`.
- Zero-dependency self-hosted Linux GPU worker (`remote-worker/start.sh`) with SSH port forwarding (`127.0.0.1`), random Bearer token authentication, and live GPU telemetry.
- Optional update notifications via read-only GitHub Releases checks.
- Refreshed dark and light desktop interface, unified vector icons, and cross-platform app icons.

### Fixed
- Accurate GPU/CPU device parsing when Hashcat outputs both CUDA and OpenCL device lists.
- Reliable child process and temporary file cleanup when jobs are cancelled or the desktop app exits.

## [0.2.0]

### Added
- RAR5 (`13000`) and 7z (`11600`, including encrypted headers) hash extraction and local verification.
- Mask, Brute-force, and Rules attack modes alongside Dictionary attacks.
- Tauri desktop app support and `.hash` / `hashcat` / `john` command export.
- Offline `stdio` MCP server (`npm run mcp`).

## [0.1.0]

### Added
- Local ZIP (ZipCrypto, WinZip AES-128/192/256, ZIP64) inspection and hash extraction.
- Offline browser Web Worker dictionary recovery with pause, resume, and cancel.
- Custom wordlist import, paste, built-in common wordlists, and clue combination generator.
- Local recovery history with optional plaintext redaction and dark/light themes.
