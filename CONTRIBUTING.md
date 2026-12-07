# Contributing to Xmemos — Official Website

Thank you for helping improve the official website for **Xmemos**!

## Before You Submit a Pull Request

1. Read [`AGENTS.md`](AGENTS.md) and [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) to keep the Oceanic Sapphire aesthetic, locked `DonateSection.astro`, and Cloudflare Pages `_routes.json` quota protections intact.
2. Ensure every new or modified source file carries the `SPDX-License-Identifier: AGPL-3.0-or-later` header.
3. Run the full local verification gate before pushing:

```bash
pnpm install --frozen-lockfile
pnpm license:check
pnpm check
pnpm test
pnpm build
```

All contributions are licensed under **GNU AGPL-3.0-or-later**.
