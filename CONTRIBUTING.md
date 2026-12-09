# Contributing

Thank you for contributing to NaiwaHashKey.

## Requirements

- **Node.js 22+** (20+ for web builds; 22+ for tests, worker, and MCP)
- **Rust >= 1.92** (when modifying `src-tauri/`)

## Local Checks

Run before opening a pull request:

```bash
npm run build:worker   # if src/remote/ changed
npm run typecheck
npm test
npm run build
```

For Rust changes:

```bash
cargo test --manifest-path src-tauri/Cargo.toml
```

## Guidelines

- Keep all archive processing local-first and memory-bounded (avoid loading whole archives into memory).
- Never commit private archives, real password dumps, personal paths, emails, tokens, or credentials.
- Contributions must align with the [Apache-2.0](LICENSE) license and [Code of Conduct](CODE_OF_CONDUCT.md).
