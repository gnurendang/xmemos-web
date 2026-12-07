// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Official donation configuration for Xmemos (Trakteer).
 * Update the QR asset at `public/images/trakteer-qr.webp` or URL below if needed.
 */

export const DONATE_CONFIG = {
  eyebrow: 'Donate',
  heading: 'Support Xmemos',
  intro:
    'Xmemos is free software, ad-free, and respectful of your freedom under GNU AGPL-3.0-or-later. If it helps you capture thoughts offline every day, consider supporting ongoing development and multi-platform releases via Trakteer.',
  trakteer: {
    url: 'https://trakteer.id/gnurendang',
    ctaLabel: 'Support on Trakteer',
    qrSrc: '/images/trakteer-qr.webp',
    qrAlt: 'Trakteer QR code to support Xmemos development',
    caption: 'Scan with QRIS, e-wallet, or mobile banking via Trakteer',
  },
} as const;
