// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

export interface PrivacyMatrixRow {
  readonly requirement: string;
  readonly implementation: string;
}

export const PRIVACY_MATRIX: readonly PrivacyMatrixRow[] = [
  {
    requirement: 'Offline-First Architecture',
    implementation:
      'Xmemos runs 100% locally on Android, GNU/Linux, Windows, and macOS. Memos, tags, attachments, Sticky Notes, and Daily Review history stay strictly on your device.',
  },
  {
    requirement: '100% GMS-Free & Zero Telemetry',
    implementation:
      'No Google Mobile Services, no crash reporters, no analytics SDKs, no advertising trackers, and no background telemetry inside the application.',
  },
  {
    requirement: 'Local Multi-User & App Lock',
    implementation:
      'Local accounts use bcrypt password hashes with PRIVATE, PROTECTED, and PUBLIC isolation, rate-limited 6-digit PIN verification, and optional Android BiometricPrompt.',
  },
  {
    requirement: 'Local SQLite & Portable Storage',
    implementation:
      'Data is stored locally in memos_prod.db (1:1 Official Memos compatible) and xmemos_local.db inside your OS user directory, /Android/media/, or ./data/ in Portable Mode.',
  },
  {
    requirement: 'Optional Map Tile Caching',
    implementation:
      'The Map view includes an offline vector world layer. Loading detailed OpenStreetMap tiles occurs only when you pan online map tiles, which are then cached locally.',
  },
  {
    requirement: 'Website Aggregate Counters',
    implementation:
      'This website sets zero cookies and stores zero IP addresses, User-Agent strings, or personal identifiers. When enabled on our host, it records only anonymous daily aggregate counts (page views, donate clicks, and package format clicks) and strictly honors Do Not Track and Global Privacy Control.',
  },
] as const;
