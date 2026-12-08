# Changelog

All notable changes to **Xmemos — Official Website** are documented in this file.

## [1.0.3] - 2026-12-08

### Fixed
- **Stale Release Cache on Android Mobile Browsers (`/download` & `/api/releases`):**
  - Separated browser HTTP caching (`Cache-Control: no-cache, max-age=0, must-revalidate`) from Cloudflare Edge CDN caching (`Cloudflare-CDN-Cache-Control: public, max-age=120`, `CDN-Cache-Control: public, max-age=120`) in `functions/api/releases.ts` (and `netlify/functions/releases.ts`), eliminating the 24-hour `stale-while-revalidate=86400` browser Disk Cache stale loop while keeping Cloudflare Edge CDN hits at 0 Function invocations for 2 minutes.
  - Bumped client `localStorage` cache key to `xm_gh_releases_v2`, aligned `CLIENT_FRESH_TTL_MS` to 2 minutes (`120_000` ms), and passed `cache: 'no-store'` on `fetchReleasesSmart()` so Android browsers bypass stale local HTTP Disk Cache entries immediately.
  - Upgraded `ReleaseExplorer` hydration on `src/pages/download.astro` from `client:idle` to `client:load` and added a `pageshow` (`event.persisted`) listener in `ReleaseExplorer.svelte` to revalidate after Android bfcache restores.
  - Updated `src/data/releases-snapshot.json` with live verified `v1.0.5` release assets.

## [1.0.2] - 2026-12-08

### Fixed
- **Mobile Overflow in `/download` Verification Drawer (`VerifyDrawer.svelte`):**
  - Added `min-w-0` to the CSS Grid container and grid children (`grid-cols-1 sm:grid-cols-2`) plus `max-w-full` on `<pre>` command blocks so long `sha256sum` / `apksigner` commands scroll cleanly inside the box instead of pushing the `Copy` button off-screen on mobile viewports.
  - Replaced `nowrap` DaisyUI `.btn` pills on long verification asset links (`.apk.idsig`, `SHA256SUMS.txt`, `SIGNING-CERT.txt`) with responsive `max-w-full break-all` bordered links so filenames never clip on narrow screens (`320px`+).

## [1.0.1] - 2026-12-08

### Changed
- **Adaptive Hero Device Frame (Android Phone `< 768px` / Desktop Laptop `>= 768px`):**
  - Replaced desktop-only laptop hero rendering on small viewports with a **Single Unified Adaptive Hardware Shell** in `src/components/home/HeroCarousel.astro`.
  - Below `768px` (`< md`), the hero automatically renders a compact Android smartphone OLED frame (`max-w-[264px] sm:max-w-[284px]`, `rounded-[2.35rem]`, subtle side buttons) with an edge-to-edge **Android Status Bar** (time, punch-hole cutout, Wi-Fi, 4-bar signal, horizontal battery indicator) and **Android Gesture Navigation Bar** (bottom pill handle).
  - Above `768px` (`md+`), the same component seamlessly renders the minimalist Laptop hardware frame without duplicating DOM nodes or timers.
  - Added 4 real Xmemos Android screenshots (`xmemos-mobile-{home,review,menu,explore}.webp` and `-sm.webp`, exact `442x908` aspect ratio) paired 1:1 with desktop screens using HTML `<picture>` + `<source media>` art direction for **0 wasted image bandwidth** across viewports.
  - Added lightweight horizontal touch swipe gesture support (`passive: true`, vertical-scroll guard, `AbortController` cleanup on `astro:before-swap`).
  - Calibrated hero wave negative margin (`Hero.astro`) and top spacing (`FeatureGrid.astro`) for clean mobile proportions.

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
