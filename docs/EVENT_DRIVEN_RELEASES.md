# Event-Driven GitHub Releases & Multi-Tier Caching (`docs/EVENT_DRIVEN_RELEASES.md`)

Xmemos's `/download` page delivers **0ms instant first paint** across **Android, GNU/Linux, Windows, and macOS** while automatically picking up newly published **`gnurendang/xmemos`** releases and minimizing Cloudflare Pages Function invocations.

## 1. How the 4-Layer Architecture Works

1. **Layer 1 — Instant Static HTML (SSG) + Verified Snapshot Fallback (`download.astro`, `src/data/releases-snapshot.json`)**
   During `pnpm build`, `download.astro` pre-renders the official release list directly into static HTML (`0ms` paint). If GitHub API is unreachable during build, `loadFallbackSnapshot()` automatically supplies the verified committed snapshot (`v1.0.5`, `v1.0.2` & `v1.0.0`).
2. **Layer 2 — True Event-Driven Auto-Rebuild (GitHub Webhook -> Cloudflare Pages Deploy Hook)**
   Whenever a release is published, edited, or deleted in `gnurendang/xmemos`, GitHub sends a single webhook `POST` to Cloudflare Pages' Deploy Hook, rebuilding `xmemos.pages.dev` (~35s) with updated static HTML. Zero cron polling.
3. **Layer 3 — Cloudflare Edge-Cached `/api/releases` (`functions/api/releases.ts`)**
   Protected by `public/_routes.json` (`include: ["/api/*"]`), `/api/releases` serves normalized JSON from Cloudflare's edge PoP using dual caching (`caches.default` + **2-minute** in-isolate memory cache), server-side `GITHUB_TOKEN` (5,000 req/hr), conditional `If-None-Match` (ETag `304` = **0 rate-limit cost**), and `Cache-Control: no-cache, max-age=0, must-revalidate` (browser) + `Cloudflare-CDN-Cache-Control: public, max-age=120` (edge CDN).
4. **Layer 4 — Persistent `localStorage` SWR + Automatic Latest-Version Switching (`client.ts`, `ReleaseExplorer.svelte`)**
   Client cache (`xm_gh_releases_v2`) persists across tabs (**2-minute** fresh window, **7-day** offline backup). Repeat visits within 2 minutes make **0 requests** to `/api/releases`.

## 2. Two-Minute Setup: GitHub Webhook -> Cloudflare Pages Deploy Hook

1. Open **Cloudflare Dashboard** -> **Workers & Pages** -> **`xmemos`** -> **Settings** -> **Builds & deployments** -> **Deploy hooks** -> **Add deploy hook** (`github-release-event`, branch `main`).
2. Open **`https://github.com/gnurendang/xmemos`** -> **Settings** -> **Webhooks** -> **Add webhook**.
3. Paste the Deploy Hook URL, set Content type to `application/json`, select **Let me select individual events**, uncheck *Pushes*, and check **ONLY `Releases`**.

## 3. Verifying Edge Caching in Production

```bash
curl -sI https://xmemos.pages.dev/api/releases
```

Expected headers:
- `HTTP/2 200`
- `content-type: application/json; charset=utf-8`
- `cache-control: no-cache, max-age=0, must-revalidate` & `cdn-cache-control: public, max-age=120`
- `x-xm-cache: HIT` (after initial cold `MISS`)
