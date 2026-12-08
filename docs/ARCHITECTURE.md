# Architecture Overview (`docs/ARCHITECTURE.md`)

**Xmemos — Official Website (`v1.0.1`)** is a strictly static-first Astro 7 web application with isolated Svelte 5 Runes interactivity exclusively on `/download` and lightweight Edge Functions for release caching and optional anonymous metrics.

## Core Design Principles

1. **Zero-JS by Default:** All marketing, FAQ, donation, and privacy pages compile to pure static HTML + tree-shaken CSS. Only `/download` hydrates `ReleaseExplorer.svelte` via `client:idle`.
2. **Single Unified Adaptive Hero Showcase (`HeroCarousel.astro`):** Uses CSS responsive breakpoints (`< 768px` Android OLED Phone with native Status Bar & Gesture Navigation Pill; `>= 768px` Laptop) combined with HTML `<picture>` + `<source media>` art direction so each device downloads only its matching WebP screenshots (`xmemos-mobile-*.webp` vs `xmemos-*.webp`) with zero duplicate DOM or timers.
3. **Cloudflare Pages Request-Quota Protection:** `public/_routes.json` strictly restricts Pages Functions routing to `/api/*`, guaranteeing that 100% of static HTML pages, images, and `_astro/*` bundles bypass Functions (**0 invocations**, free & unlimited bandwidth).
4. **UNIX Modularity:**
   - `src/config/`: Pure typed data (`site.ts`, `features.ts`, `faq.ts`, `privacy.ts`, `donate.ts`).
   - `src/lib/github/`: 4-platform release classifier (`classifier.ts`), Android-first OS detector (`os-detect.ts`), 3-minute SWR client (`client.ts`), verified snapshot loader (`snapshot.ts`), and allowlist GFM Markdown renderer (`markdown.ts`).
   - `src/lib/metrics/`: Strict payload allowlist (`schema.ts`) and DNT/GPC-aware beacon (`beacon.ts`).
   - `src/lib/seo/`: Safe Schema.org JSON-LD builders (`jsonld.ts`).
   - `src/components/home/`: `Hero.astro`, `HeroCarousel.astro`, `FeatureGrid.astro`, `FaqSection.astro`, and locked `DonateSection.astro`.
   - `src/components/downloads/`: Svelte 5 Runes island (`ReleaseExplorer.svelte`, `AssetRow.svelte`, `PlatformIcon.svelte`, `VerifyDrawer.svelte`, `EmptyReleaseState.svelte`).
   - `src/components/layout/`: `Navbar.astro`, `Footer.astro`, `WaveDivider.astro`, `SubpageHeader.astro`, `BackToTop.astro`, `SeoHead.astro`.
   - `functions/api/` & `netlify/functions/`: Edge endpoints (`/api/releases`, `/api/metrics`).

## View Transitions (`<ClientRouter fallback="swap" />`)

`BaseLayout.astro` enables Astro's `<ClientRouter fallback="swap" />` with `transition:persist` on `Footer.astro` (`xm-footer`) and `BackToTop.astro` (`xm-back-to-top`). All interactive `.astro` scripts bind on `astro:page-load` and tear down listeners/timers on `astro:before-swap` via `AbortController`.
