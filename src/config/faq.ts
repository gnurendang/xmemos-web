// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

export interface FaqItem {
  readonly question: string;
  readonly paragraphs: readonly string[];
  readonly links?: readonly { readonly label: string; readonly href: string; readonly external?: boolean }[];
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'Who is developing Xmemos?',
    paragraphs: [
      'Xmemos is an independent free software microblogging and knowledge-capture application created and maintained by Xmemos Contributors under the GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later).',
    ],
  },
  {
    question: 'Does Xmemos require an internet connection or cloud account?',
    paragraphs: [
      'No. Xmemos is 100% offline-first and GMS-free. All memos, attachments, local multi-user profiles, FTS5 search indexes, and the built-in offline vector world map work locally without any cloud server or tracking.',
      'Optional OpenStreetMap tile loading is only triggered when you browse online map regions, and fetched tiles are cached locally for offline reuse.',
    ],
  },
  {
    question: 'Is Xmemos compatible with Official FOSS Memos databases?',
    paragraphs: [
      'Yes. Xmemos maintains 1:1 SQLite schema compatibility with Official FOSS Memos (memos_prod.db). You can export atomic .db snapshots via VACUUM INTO or portable .xmemos ZIP archives with SHA-256 manifests and move them freely between Xmemos and self-hosted Memos instances.',
    ],
  },
  {
    question: 'Which operating systems and package formats are supported?',
    paragraphs: [
      'Official releases target Android API 24 to 36 (deterministic v2/v3 signed .apk for arm64-v8a, armeabi-v7a, x86_64, and universal), GNU/Linux (.AppImage and .flatpak for x86_64 and aarch64), Windows 10/11 (offline NSIS -setup.exe and self-contained -portable.zip), and macOS 12+ (arm64 and x64 .dmg).',
    ],
    links: [{ label: 'Browse official downloads', href: '/download' }],
  },
  {
    question: 'How can I verify my download or support Xmemos development?',
    paragraphs: [
      'Every official release ships with SHA256SUMS.txt, Android SIGNING-CERT.txt fingerprints, APK v4 .idsig signatures, and SLSA build provenance. Use the verification commands on the Download page before installing.',
      'If Xmemos helps organize your daily notes and ideas, you can contribute translations, report issues, or support cross-platform builds via Trakteer below.',
    ],
    links: [{ label: 'Support via Trakteer', href: '/#donate' }],
  },
] as const;
