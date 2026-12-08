# Xmemos — Official Website (`v1.0.2`)

Official landing page and verified multi-platform download portal for **[Xmemos](https://github.com/gnurendang/xmemos)** — privacy-first, 100% offline-first microblogging and knowledge-capture free software with 1:1 Official Memos SQLite compatibility.

- **Production Custom Domain:** `https://xmemos.unix.my.id`
- **Cloudflare Pages Domain:** `https://xmemos.pages.dev`
- **Application Repository:** `https://github.com/gnurendang/xmemos`
- **Official Releases:** `https://github.com/gnurendang/xmemos/releases`
- **License:** GNU Affero General Public License v3.0 or later (`AGPL-3.0-or-later`)

## Key Highlights

- **Adaptive Device Showcase:** Automatically displays an **Android smartphone OLED frame** (complete with edge-to-edge Android Status Bar and Gesture Navigation Pill + touch swipe) on mobile screens (`< 768px`) and a **Laptop frame** on desktop (`>= 768px`), powered by a single `<picture>` art-directed carousel with zero wasted image bandwidth.
- **Zero-JS Static by Default:** Built with Astro 7 (`output: 'static'`), Tailwind CSS v4, DaisyUI v5 (tree-shaken to `button`, `checkbox`, `select`, `table`), and Svelte 5 Runes isolated strictly to `/download`.
- **Ultra-Low Cloudflare Pages Request Footprint:** Explicit `public/_routes.json` restricts Pages Functions strictly to `/api/*` so 100% of HTML pages, WebP screenshots, and `_astro/*` bundles are served from Cloudflare's free unlimited static CDN (**0 Function invocations**).
- **4-Platform Download Portal (`/download`):** Automatically detects visitor OS (prioritizing **Android** before **GNU/Linux**, plus **Windows** and **macOS**) and classifies all official Xmemos packages (`.apk`, `.AppImage`, `.flatpak`, `-setup.exe`, `-portable.zip`, `.dmg`) alongside `SHA256SUMS.txt`, `SIGNING-CERT.txt`, and `.apk.idsig` verification artifacts.
- **4-Layer Event-Driven Release Sync:** SSG build-time fetch + verified `releases-snapshot.json` fallback + 3-minute Edge-cached `/api/releases` with conditional ETag `304` + 3-minute `localStorage` SWR.
- **Privacy-First:** Zero cookies, zero third-party trackers, strict CSP headers, and optional anonymous daily aggregate counters on Neon PostgreSQL that honor Do Not Track (DNT) and Global Privacy Control (GPC).

## Quick Start

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
pnpm dev
```

Or run inside a Podman / Docker container:

```bash
podman compose up
```

## Documentation

- [`AGENTS.md`](AGENTS.md) — Universal AI Agent rules & non-negotiable invariants
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Modular architecture & component boundaries
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — Oceanic Sapphire Liquid Glass tokens, adaptive hero frame & anti-AI-slop rules
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Cloudflare Pages (`xmemos.pages.dev` & `xmemos.unix.my.id`), Netlify, Vercel
- [`docs/EVENT_DRIVEN_RELEASES.md`](docs/EVENT_DRIVEN_RELEASES.md) — 4-layer release sync & GitHub Deploy Hook setup
- [`docs/SEO.md`](docs/SEO.md) — Canonical URLs, sitemap, Open Graph & JSON-LD structured data
- [`docs/DONATIONS.md`](docs/DONATIONS.md) — Locked Trakteer QRIS donation configuration
- [`docs/TELEMETRY_NEON.md`](docs/TELEMETRY_NEON.md) — Privacy-first anonymous Neon PostgreSQL counters
- [`docs/CONTAINER_DEV.md`](docs/CONTAINER_DEV.md) — Podman / Docker container workflow
- [`docs/LICENSE_HEADERS.md`](docs/LICENSE_HEADERS.md) — Automated SPDX `AGPL-3.0-or-later` auditing

## License

Copyright (C) 2026 Xmemos Contributors. Licensed under **GNU AGPL-3.0-or-later**. See [`LICENSE`](LICENSE).
