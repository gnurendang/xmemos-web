# SPDX License Headers (`docs/LICENSE_HEADERS.md`)

Every source file in **Xmemos — Official Website** carries the canonical **GNU AGPL-3.0-or-later** SPDX header matching the main `gnurendang/xmemos` repository:

```text
Xmemos — Official Website
Copyright (C) 2026 Xmemos Contributors
SPDX-License-Identifier: AGPL-3.0-or-later
```

## Commands

- Audit all files: `pnpm license:check`
- Auto-inject missing headers: `pnpm license:add`
- Audit `.astro` & `.svelte` markup directly: `node scripts/license-markup.mjs --check`

`scripts/ci/check-license.sh` combines `google/addlicense@v1.2.0` (for `.ts`, `.mjs`, `.css`, `.sh`, `.yml`, `.yaml`, `.toml`, `.sql`) with `scripts/license-markup.mjs` (for `.astro` and `.svelte`).
