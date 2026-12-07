# Changelog

All notable changes to **Xmemos — Official Website** are documented in this file.

## [1.0.0] - 2026-12-08

### Added
- **Initial Official Website Release for Xmemos (`gnurendang/xmemos`):**
  - Canonical domain configured to `https://xmemos.unix.my.id` with Cloudflare Pages deployment target `https://xmemos.pages.dev`.
  - **Oceanic Sapphire Liquid Glass** visual identity (`#06287a`, `#0056d2`, `#0a84ff`, `#3ac0ff`) derived from Xmemos's official `static/icon.svg`, paired with a custom Xmemos SVG line pattern (memos, `#tags`, map pins, calendar, local lock).
  - **4 Real Xmemos WebP Application Screens** in `HeroCarousel.astro` (Workspace Home, New Memo Editor, Interactive Offline/OSM Map, Daily Review Calendar) encoded in dual-resolution `1440w` and `840w` WebP.
  - **4-Platform Download Portal (`/download`):** Full support for **Android** (`arm64-v8a`, `armeabi-v7a`, `x86_64`, `universal` `.apk`), **GNU/Linux** (`x86_64` & `aarch64` `.AppImage` and `.flatpak`), **Windows 10/11** (NSIS `-setup.exe` and `-portable.zip`), and **macOS 12+** (`arm64` & `x64` `.dmg`).
  - **Android-First OS Detection & Verification Drawer:** Detects Android visitors accurately before GNU/Linux fallback, classifies `.apk.idsig` and `SIGNING-CERT.txt` as verification artifacts, and provides copyable `sha256sum` and `apksigner verify --print-certs` commands.
  - **Cloudflare Pages Request-Quota Protection:** Added `public/_routes.json` (`include: ["/api/*"]`) so all static pages and assets bypass Pages Functions (**0 invocations**), paired with 3-minute edge + client SWR caching and immutable cache headers for `/images/*` and `/_astro/*`.
  - **Verified Live Release Snapshot:** Bundled `src/data/releases-snapshot.json` with verified `v1.0.2` and `v1.0.0` releases from `gnurendang/xmemos`.
  - **Complete SEO & Structured Data:** `WebSite`, `SoftwareApplication` (`ProductivityApplication` across Android, GNU/Linux, Windows, macOS), `FAQPage`, and `BreadcrumbList` JSON-LD schemas.
  - **Locked Trakteer Donation Component:** Preserved `DonateSection.astro` and lossless `trakteer-qr.webp` intact.
  - **SPDX `AGPL-3.0-or-later` Compliance & Anti-Regression Documentation:** Updated all source headers, `AGENTS.md`, and `docs/*.md`.
