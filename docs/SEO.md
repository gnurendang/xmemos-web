# SEO & Structured Data (`docs/SEO.md`)

## Canonical & Sitemap Configuration

- **Canonical Origin:** `https://xmemos.unix.my.id` (`astro.config.ts` & `src/config/site.ts`).
- **Sitemap:** Auto-generated at `https://xmemos.unix.my.id/sitemap-index.xml` via `@astrojs/sitemap` with `/404` excluded.
- **Robots:** `public/robots.txt` allows `/` while disallowing `/api/`.
- **Error Page:** `src/pages/404.astro` sets `noindex={true}` (`robots: noindex, nofollow`, no canonical link).

## JSON-LD Structured Data (`src/lib/seo/jsonld.ts`)

All inline `<script type="application/ld+json">` payloads are safely serialized through `serializeJsonLd()` (escaping `<`, `>`, `&`, U+2028, U+2029):

- **Home (`/`):** `WebSite` + `SoftwareApplication` (`ProductivityApplication`, `Android, GNU/Linux, Windows, macOS`, free, AGPL-3.0, latest version from snapshot, absolute `xmemos-home.webp` screenshot) + `FAQPage`.
- **Download (`/download`):** `SoftwareApplication` (live/snapshot latest version) + `BreadcrumbList`.
- **Privacy (`/privacy`):** `BreadcrumbList`.
