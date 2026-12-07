# Deployment Guide (`docs/DEPLOYMENT.md`)

**Xmemos — Official Website** is engineered primarily for **Cloudflare Pages** with ultra-low Function request usage, while remaining portable to Netlify and Vercel.

## 1. Cloudflare Pages (Recommended Production Target)

- **Pages Subdomain:** `https://xmemos.pages.dev`
- **Canonical Custom Domain:** `https://xmemos.unix.my.id`
- **Build command:** `pnpm build`
- **Build output directory:** `dist`
- **Node.js version:** `24` (via `.node-version`)

### Environment Variables (Cloudflare Pages Settings)
- `GITHUB_TOKEN` *(Optional, recommended)*: Fine-Grained Personal Access Token with public read-only access (`5,000 req/hr` vs `60 req/hr` anonymous).
- `DATABASE_URL` *(Optional)*: Pooled Neon PostgreSQL connection string for anonymous daily counters in `functions/api/metrics.ts`. When unset, `/api/metrics` returns `204` cleanly.

### Request-Quota Protection (`public/_routes.json`)
`public/_routes.json` is copied into `dist/_routes.json` on build:

```json
{
  "version": 1,
  "include": ["/api/*"],
  "exclude": []
}
```

This guarantees that **all static pages and assets** (`/`, `/download`, `/privacy`, `/404`, `/images/*`, `/_astro/*`, `/favicon.svg`, `/robots.txt`, `/sitemap-index.xml`) are served directly by Cloudflare's unlimited free static CDN with **0 Function invocations**. Only `/api/releases` (cached 3 minutes at edge & browser) and `/api/metrics` (deduplicated per session) invoke Functions.

## 2. Custom Domain DNS (`xmemos.unix.my.id`)

1. Open Cloudflare Dashboard -> **Workers & Pages** -> **`xmemos`** -> **Custom domains**.
2. Add `xmemos.unix.my.id` (CNAME pointing to `xmemos.pages.dev`).
3. Verify `https://xmemos.unix.my.id/sitemap-index.xml` and `https://xmemos.unix.my.id/robots.txt`.

## 3. Alternative Hosts (Netlify / Vercel)

- **Netlify:** Pre-configured via `netlify.toml` and `netlify/functions/{releases,metrics}.ts`.
- **Vercel:** Pre-configured via `vercel.json` (static site; `/download` falls back automatically to client-side GitHub API with ETag caching).
