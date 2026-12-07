// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export const SITE = {
  name: 'Xmemos',
  url: 'https://xmemos.unix.my.id',
  tagline: 'Capture thoughts, strictly offline',
  description:
    'Privacy-first, 100% offline-first microblogging and knowledge-capture free software for Android, GNU/Linux, Windows, and macOS with 1:1 Official Memos SQLite compatibility. Licensed under GNU AGPL-3.0-or-later.',
  ogImage: '/images/xmemos-home.webp',
  ogImageWidth: 1440,
  ogImageHeight: 867,
  ogImageAlt: 'Xmemos offline-first free software workspace interface with memos, filters, and activity calendar',
  repoUrl: 'https://github.com/gnurendang/xmemos',
  releasesUrl: 'https://github.com/gnurendang/xmemos/releases',
  issuesUrl: 'https://github.com/gnurendang/xmemos/issues',
  licenseUrl: 'https://www.gnu.org/licenses/agpl-3.0.en.html',
  licenseName: 'GNU AGPL-3.0-or-later',
  location: 'Free Software Community Project',
  copyright: '© 2026 Xmemos Contributors. Licensed under GNU AGPL-3.0-or-later.',
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/#features' },
  { label: 'Download', href: '/download' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Help', href: '/#help' },
  { label: 'Donate', href: '/#donate' },
] as const;
