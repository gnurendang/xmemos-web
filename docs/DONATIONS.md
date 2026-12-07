# Donations Configuration (`docs/DONATIONS.md`)

**Xmemos** is 100% free software (`GNU AGPL-3.0-or-later`) with no ads, paywalls, or corporate tracking. Community support is handled via **Trakteer** (`https://trakteer.id/gnurendang`).

## Locked Component Invariants

- **Component (`src/components/home/DonateSection.astro`):** Markup, layout, `#be1e2d` CTA styling, and `data-metric-donate` attributes are **locked** and must not be altered.
- **QR Asset (`public/images/trakteer-qr.webp`):** Must remain encoded as **lossless WebP** (`240x240` crisp quiet-zone framing) so QRIS scanners read it reliably on all screens.
- **Copy (`src/config/donate.ts`):** Only update text copy or URL inside `DONATE_CONFIG` if the official Trakteer page changes.
