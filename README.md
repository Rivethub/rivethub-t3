# RivetHub T3 Plugin (`rivethub.t3`)

Native React + Effect/Schema plugin bringing [RivetHub](https://rivethub.io) local AI memory, unified cross-harness session recall & resume, and end-to-end encrypted Hub/direct sharing directly into [T3 Code](https://github.com/pingdotgg/t3code).

## Features

- **Native `/memory` workspace**: Today & Review queue, Unified Search, Library (Sessions with Summary Tree + Transcript + lazy tool output, Topics, Entities), and **Shared** (Hub Spaces + in-root 6-step Send & 3-step Receive overlays supporting `rivethub.cloud`, self-hosted enterprise clouds, and internal Team servers).
- **Thread Memory side panel**: Project-scoped context recall, one-click **Insert into Composer**, **Resume / Continue in T3**, and **Share Thread**.
- **Settings -> Memory**: Local `rh` node status & lifecycle controls, harness integration setup with dry-run diff preview, share keys, and share servers.
- **Security by construction**:
  - Loopback-only SSRF guard (`127.0.0.1` connect with pinned TLS `holder.cert.pem` + `timingSafeEqual` leaf digest check).
  - Hardened `local-owner.token` load (`O_NOFOLLOW` + `fstat` mode `0o077` check), in-memory session cookie + `X-RH-CSRF` jar.
  - Sensitive/mutation/sharing commands require `access: "owner-ui"` (blocking MCP/guest callers before schema decode) plus single-use step-up confirmation challenges (`t3.prepareAction` / `t3.confirmAction`).
  - Zero browser storage (`localStorage`/`sessionStorage`/`indexedDB`) or query caching in `src/core/share/`.

## Requirements

- A T3 Code host with the RivetHub plugin SDK extensions (see `philbert440/t3code` branch `feat/rivethub-plugin-host`).
- `rh` CLI / local RivetHub node (`v0.8.3+`). Note: Windows native is not supported yet; WSL2 Linux works seamlessly.

## Quick Install

```bash
curl -fsSL https://raw.githubusercontent.com/Rivethub/rivethub-t3/main/scripts/install.sh | bash
```

Then in T3 Code: **Settings -> Plugins -> enable `RivetHub Memory`** and approve its web module.

## Local Development

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm dev        # watches src/ and atomically hot-reloads into ~/.t3/userdata/plugins/rivethub.t3
```

To refresh the vendored T3 plugin SDK type snapshot from a local `t3code` checkout:

```bash
T3CODE_DIR=/home/phil/work/t3code pnpm sync-sdk
```
