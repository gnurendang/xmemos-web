// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

export type FeatureIconKey = 'sqlite' | 'private' | 'sticky' | 'markdown' | 'backup' | 'free';

export interface FeatureItem {
  readonly icon: FeatureIconKey;
  readonly title: string;
  readonly description: string;
  readonly links?: readonly { readonly label: string; readonly href: string; readonly external?: boolean }[];
}

export const FEATURES: readonly FeatureItem[] = [
  {
    icon: 'sqlite',
    title: '1:1 Memos SQLite',
    description:
      'Uses the exact memos_prod.db schema of Official FOSS Memos. Export and import .db or .xmemos archives to or from self-hosted servers with zero data loss.',
  },
  {
    icon: 'private',
    title: '100% Offline & Private',
    description:
      'Local SQLite WAL with FTS5 search, multi-user roles (HOST, ADMIN, USER), PRIVATE/PROTECTED/PUBLIC isolation, 6-digit PIN lock, and Android biometrics.',
  },
  {
    icon: 'sticky',
    title: 'Sticky Notes & Widgets',
    description:
      'Pin memos as floating Desktop Sticky Notes across 6 color palettes that survive OS restarts, plus native Desktop shortcuts and Android Home Screen widgets.',
  },
  {
    icon: 'markdown',
    title: 'Rich Markdown & Map',
    description:
      'KaTeX math, 28-language PrismJS highlighting, nested #tags, Daily Review calendar, 60fps offline vector map with OpenStreetMap and OsmAnd handoff, and PNG Share Cards.',
  },
  {
    icon: 'backup',
    title: 'Atomic Backup & Portable',
    description:
      'Create atomic .db backups via VACUUM INTO or SHA-256 verified .xmemos ZIP archives, and run Desktop Portable Mode with self-contained ./data/ storage.',
  },
  {
    icon: 'free',
    title: 'Free Software',
    description:
      '100% GMS-free software respecting your four essential freedoms under GNU AGPL-3.0-or-later, with English, Indonesian, and Spanish support. Powered by community support.',
    links: [{ label: 'your donations', href: '/#donate' }],
  },
] as const;
