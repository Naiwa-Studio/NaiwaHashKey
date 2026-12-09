# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `0.3.x` | Yes |
| `< 0.3.0` | No |

## Privacy & Security Model

- Archives are inspected locally via bounded byte slices and are never uploaded.
- The optional self-hosted Linux GPU worker binds to `127.0.0.1` by default, accepts only extracted hash strings and attack parameters, and requires Bearer token authentication (`https://` enforced for non-loopback hosts).
- The offline MCP server communicates strictly over `stdio` without opening network ports.
- Optional update checks issue a read-only GET request to the public GitHub Releases API without transmitting local identifiers or file data.

## Reporting a Vulnerability

Please do **not** open a public issue for security vulnerabilities.

Report vulnerabilities privately using GitHub's **Security → Advisories → Report a vulnerability** page on this repository, including reproduction steps and affected version.
