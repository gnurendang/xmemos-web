# Universal AI Agent Engineering Rules (`AGENTS.md`)

This file is the **Single Source of Truth (SSOT)** for every AI coding assistant (Cursor, GitHub Copilot, Antigravity IDE, Claude Code, Codex, Gemini, Windsurf, Aider) working on **Xmemos — Official Website**.

## 1. Zero-Hallucination & Verification Mandate
- **Never guess, assume, or fabricate** package versions, API responses, CLI flags, release tags, or download URLs.
- Always verify latest documentation, peerDependencies, and upstream API schemas from official sources before changing dependencies or integrations.
- Never invent fake GitHub releases, fake checksums, fake download counts, or fake donation links.

## 2. Non-Negotiable Visual, Copy, Donate & Anti-AI-Slop Invariants (Read `docs/DESIGN_SYSTEM.md`)
- **GNU Free Software Terminology**: Always refer to Xmemos as **free software** (respecting the four essential freedoms under GNU AGPL-3.0-or-later) rather than reducing it to merely "open-source".
- **Immutable Donate Element Lock**: `src/components/home/DonateSection.astro`, `public/images/trakteer-qr.webp` (lossless WebP), the Trakteer URL (`https://trakteer.id/gnurendang`), the `#be1e2d` CTA button, and `data-metric-donate` attributes are **locked**. NEVER alter the markup, layout, or styling of `DonateSection.astro`.
- **Theme Lock (Oceanic Sapphire Liquid Glass)**: Use `#06287a`, `#0056d2`, `#0a84ff`, `#3ac0ff` (`src/styles/global.css`), derived directly from Xmemos's official `static/icon.svg`, plus `#be1e2d` exclusively for the Trakteer donation CTA. **NEVER** introduce purple/violet (`#7b1fa2`, `#5b3be8`, `indigo-*`, `purple-*`) or warm beige/terracotta themes.
- **Wave Geometry & Android Seam-Cap Lock**: Keep the C1-smooth asymmetric Bézier curves AND the 2px white seam-cap strips (`-mb-[2px]` / `-mt-[2px]` + `h-[2px] bg-white`) in `src/components/layout/WaveDivider.astro` intact so Android fractional-DPR screens never bleed a 1px blue hairline.
- **Frameless Mobile Hamburger & Zero-Shift Floating Overlay**: Keep `#xm-nav-toggle` frameless (no border/card box, 44x44px invisible tap target) and keep `#xm-mobile-menu` out-of-flow (`absolute inset-x-4 top-full z-50`) with a flat `#xm-nav-backdrop` scrim (no `backdrop-blur`). **NEVER** put `#xm-mobile-menu` in normal document flow and **NEVER** add `contain: layout` to `.brand-gradient-bg` (it traps `position: fixed` scrims inside `SubpageHeader`).
- **Adaptive Hero Device Frame Lock (`HeroCarousel.astro`)**:
  - Keep **one single unified carousel DOM** (`data-xm-carousel`) that automatically renders as an **Android Smartphone OLED frame** (`< 768px` / `< md`, with top Android Status Bar and bottom Android Gesture Navigation Pill, `aria-hidden="true"`) and transforms into a **Laptop frame** (`>= 768px` / `md+`, with webcam dot and aluminum keyboard deck lip).
  - ALWAYS use HTML `<picture>` with `<source media="(max-width: 767px)">` (`xmemos-mobile-*.webp`, exact `442/908` aspect ratio) and `<source media="(min-width: 768px)">` (`xmemos-*.webp`, `1680/1012` aspect ratio) so mobile and desktop browsers never waste bandwidth downloading hidden device screenshots.
  - NEVER split into two duplicate DOM carousels or duplicate `setInterval` timers. Keep touch swipe listeners (`passive: true`) bound to `carouselAbortController.signal` with `astro:before-swap` teardown.
- **Professional & WCAG 2.1 AA `/download` Presentation**:
  - Support all 4 Xmemos platforms: **Android**, **GNU/Linux**, **Windows**, and **macOS**.
  - NEVER display "Recommended" banners/labels, raw GitHub download counters (`1 downloads`), or duplicate release tags (`Xmemos v1.0.2 v1.0.2`).
  - NEVER place `asset.sizeFormatted` inside a `truncate` container with `asset.name`.
  - ALWAYS keep `min-w-0` on CSS Grid items containing `<pre>` blocks and `max-w-full break-all` on long verification asset links in `VerifyDrawer.svelte` so mobile viewports never clip code blocks or push `Copy` buttons off-screen.
  - NEVER use `text-slate-400` for readable text on white surfaces (use `text-slate-500` / `text-slate-600` for WCAG AA `>= 4.5:1`), and keep mobile buttons/tabs `>= 44px` tall with unique `aria-label` attributes.
- **Zero GitHub Clutter Outside Footer**: NEVER add GitHub navigation links or repetitive `GitHub` / `gnurendang/xmemos` text to Hero, Features, FAQ, Donate, Privacy, or `/download` UI text. GitHub links belong **exclusively in `src/components/layout/Footer.astro`**.
- **Strict 2026 Anti-AI-Slop & Motion Ban**:
  - NEVER perch pre-heading eyebrow kickers above `<h1>`/`<h2>`.
  - NEVER use `transition-all` / `transition: all`; name explicit CSS properties (`transition-colors`, `transition-[opacity,transform]`, etc.).
  - NEVER add decorative colored status dots, fake telemetry bars, decorative pill badges above headings, or decorative `01`/`02` heading numbers.
  - Follow **DaisyUI Blueprint Quiet Chrome**: keep secondary actions and equal-footing installer rows neutral (`btn-ghost` or `border-slate-300 bg-white`).
  - NEVER nest bordered cards inside bordered cards; use hairline dividers and collapsible `<details>` disclosures.

## 3. Cloudflare Pages Request-Quota Protection, SEO & `<ClientRouter />`
- **Mandatory `public/_routes.json` Lock**: Keep `public/_routes.json` strictly set to `{"version": 1, "include": ["/api/*"], "exclude": []}` so 100% of static HTML, images, and `_astro/*` bundles are served directly from Cloudflare's free unlimited static CDN (**0 Function invocations**). NEVER change `include` to `["/*"]`.
- **Canonical Domain & Cloudflare Pages Domain (`docs/SEO.md`, `docs/DEPLOYMENT.md`)**:
  - Canonical domain: `https://xmemos.unix.my.id` (`astro.config.ts`, `SITE.url`, `public/robots.txt`).
  - Cloudflare Pages domain: `https://xmemos.pages.dev`.
  - Keep `@astrojs/sitemap` configured with `/404` excluded, `SeoHead.astro` emitting absolute `og:image` URLs, `/404` marked `noindex={true}`, and all JSON-LD serialized strictly via `serializeJsonLd()` (`src/lib/seo/jsonld.ts`).
- **Mandatory `<ClientRouter />` Script Lifecycle**: `BaseLayout.astro` enables `<ClientRouter fallback="swap" />` from `'astro:transitions'`. Every `<script>` block in `.astro` files MUST initialize inside `document.addEventListener('astro:page-load', init)` and tear down global listeners/intervals inside `document.addEventListener('astro:before-swap', cleanup)` via `AbortController`.
- **Instant Zero-Flicker `/download` Auto-Update & 2-Minute SWR & Anti-Stale-Disk-Cache Invariants (`docs/EVENT_DRIVEN_RELEASES.md`)**:
  - **NEVER** revert `ReleaseExplorer.svelte` to an unconditional blocking fetch on `onMount()`, and **ALWAYS** auto-advance `selectedTag` to newly published releases via `userPickedVersion` tracking.
  - Keep `CLIENT_FRESH_TTL_MS = 120_000` and edge `ISOLATE_TTL_MS = 120_000` (with 0-cost ETag `304`), ALWAYS separate `Cache-Control: no-cache, max-age=0, must-revalidate` (browser) from `Cloudflare-CDN-Cache-Control: public, max-age=120` (edge CDN), NEVER put `stale-while-revalidate=86400` on browser `Cache-Control` for `/api/releases`, and keep `cache: 'no-store'` in `fetchReleasesSmart()` + `client:load` + `pageshow` bfcache listener.
  - Keep `detectVisitorOs()` checking `android` **before** `linux` (Android UA strings contain `"Linux"`).
  - Keep `classifyFormat()` checking `.apk.idsig` and `signing-cert` **before** `.apk`.
- **DaisyUI v5 Tree-Shaking**: Keep `@plugin "daisyui" { themes: light --default; include: button, checkbox, select, table; logs: false; }` in `src/styles/global.css`.
- **Strict `pnpm` Peer Dependencies & SSOT `vite.config.ts`**: Keep `vite@^8.4.1` declared explicitly in `package.json`, with `vite.config.ts` imported as SSOT by `astro.config.ts`.
- **Zero-JS by default**: Keep static UI in `.astro` and Svelte 5 Runes exclusively on `/download`.

## 4. Security, Privacy & Data Integrity
- Every download URL rendered on `/download` MUST pass `isTrustedDownloadUrl()` (`https://github.com/gnurendang/xmemos/releases/download/`).
- Every release note body MUST be rendered through `renderSafeReleaseNotes()` (`src/lib/github/markdown.ts`, full HTML-escaping GFM renderer). Never pass raw untrusted HTML into `{@html}`.
- `GITHUB_TOKEN` must remain strictly server-side (`download.astro`, `functions/api/releases.ts`, `netlify/functions/releases.ts`) and never leak to client bundles.
- `functions/api/metrics.ts` and `netlify/functions/metrics.ts` MUST validate all inputs via `validateMetricPayload()`, use parameterized Neon SQL templates, NEVER store IP addresses, User-Agent strings, or cookies, and ALWAYS return `204` cleanly when `DATABASE_URL` / `NETLIFY_DATABASE_URL` is unset.
- Client `beacon.ts` MUST respect `Do Not Track` and `Global Privacy Control`.

## 5. Mandatory License Headers (SPDX AGPL-3.0-or-later)
- Every source file (`.ts`, `.mjs`, `.css`, `.astro`, `.svelte`, `.sh`, `.yml`, `.yaml`, `.toml`, `.sql`) MUST include the canonical `SPDX-License-Identifier: AGPL-3.0-or-later` header.
- Run `pnpm license:check` before finishing any change.

## 6. Required Verification Gate Before Concluding Any Task
1. `pnpm install --frozen-lockfile` — zero unmet peer dependency warnings.
2. `pnpm check` (`astro check && tsc --noEmit`) — 0 errors, 0 warnings.
3. `pnpm test` — all unit tests in `tests/` pass.
4. `pnpm license:check` — 100% SPDX AGPL-3.0-or-later compliance.
5. `pnpm build` — clean static output in `dist/` containing `dist/_routes.json`, `dist/_headers`, `dist/sitemap-index.xml`, `dist/robots.txt`.
6. Update relevant `docs/*.md` files whenever architecture, SEO, telemetry, deployment, or design rules change.
