# Privacy-First Anonymous Metrics (`docs/TELEMETRY_NEON.md`)

**Xmemos — Official Website** optionally records strictly anonymous daily aggregate counters in **Neon PostgreSQL** via `/api/metrics` (`functions/api/metrics.ts` and `netlify/functions/metrics.ts`).

## Privacy Guarantees

- Zero cookies, zero IP addresses, zero User-Agent strings, zero fingerprinting, zero PII.
- Client `src/lib/metrics/beacon.ts` automatically opts out when `Do Not Track` (`DNT: 1`) or `Global Privacy Control` (`GPC`) is enabled.
- `trackPageView()` deduplicates per path per browser session via `sessionStorage` (`xm_pv_<path>`), minimizing Function calls.
- When `DATABASE_URL` is not configured, `/api/metrics` immediately returns `204 No Content`.

## Allowed Metric Labels (`src/lib/metrics/schema.ts`)

- `pageview`: `/`, `/download`, `/privacy`
- `donate`: `trakteer-qr`, `trakteer-button`
- `download`: `android-apk`, `linux-appimage`, `linux-deb`, `linux-flatpak`, `linux-rpm`, `linux-archive`, `windows-exe`, `windows-portable`, `windows-msi`, `windows-archive`, `macos-dmg`, `macos-archive`, `other`

## Database Migration

Run `db/migrations/001_daily_metrics.sql` against your Neon PostgreSQL database once to create `daily_metrics` and `idx_daily_metrics_day`.
