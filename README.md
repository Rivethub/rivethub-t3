# RivetHub T3 Plugin (`rivethub.t3`)

Native React + Effect/Schema plugin bringing [RivetHub](https://rivethub.io) local AI memory, unified cross-harness session recall & resume, and end-to-end encrypted Hub/direct sharing directly into [T3 Code](https://github.com/pingdotgg/t3code).

## Features

- **The full RivetHub app at `/memory`**: every page of RivetHub's own web app (Today, Review, Sessions, Topics, Entities, Search, Shared, Share, Receive, Stats, Guide, Settings) runs as native React inside T3. It follows T3's light or dark appearance and T3's Back and Forward.
- **Thread Memory side panel**: Project-scoped context recall, one-click **Insert into Composer**, **Resume / Continue in T3**, and **Share Thread**.
- **Settings -> Memory**: opens RivetHub's settings. When the local `rh` node is missing or stopped, the page offers to install or start it.
- **Security by construction**:
  - Loopback-only SSRF guard (`127.0.0.1` connect with pinned TLS `holder.cert.pem` + `timingSafeEqual` leaf digest check).
  - Hardened `local-owner.token` load (`O_NOFOLLOW` + `fstat` mode `0o077` check), in-memory session cookie + `X-RH-CSRF` jar.
  - The app reaches the node only through the owner-only `rh.request` command, which admits the API families its client uses and never `/api/auth`. Cookies, CSRF and owner tokens stay on the T3 server. These requests rely on the app's own confirmations, not on the step-up challenges below.
  - Other sensitive/mutation/sharing commands require `access: "owner-ui"` (blocking MCP/guest callers before schema decode) plus single-use step-up confirmation challenges (`t3.prepareAction` / `t3.confirmAction`).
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

To refresh the vendored RivetHub app (Apache-2.0, in `vendor/rivethub-app`) from a local `rivethub-app` checkout:

```bash
RIVETHUB_APP_DIR=/home/phil/work/rivethub-app pnpm sync:rivethub-app
```

`src/adapters/rivethub-web/replacements` holds the few modules that T3 needs to differ. After a sync, a changed hash under `replaced` in `vendor/rivethub-app/SOURCE.json` means that replacement needs a look.
