// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { DistributionFormat, OperatingSystem } from '@/lib/github/types.ts';

export type MetricEventType = 'pageview' | 'donate' | 'download';

export interface MetricPayload {
  readonly event: MetricEventType;
  readonly label: string;
}

const ALLOWED_LABELS: Record<MetricEventType, ReadonlySet<string>> = {
  pageview: new Set(['/', '/download', '/privacy']),
  donate: new Set(['trakteer-qr', 'trakteer-button']),
  download: new Set([
    'android-apk',
    'linux-appimage',
    'linux-deb',
    'linux-flatpak',
    'linux-rpm',
    'linux-archive',
    'windows-exe',
    'windows-portable',
    'windows-msi',
    'windows-archive',
    'macos-dmg',
    'macos-archive',
    'other',
  ]),
};

export function toDownloadMetricLabel(
  os: OperatingSystem,
  format: DistributionFormat,
): string {
  switch (format) {
    case 'Android APK (.apk)':
      return 'android-apk';
    case 'AppImage':
      return 'linux-appimage';
    case 'DEB':
      return 'linux-deb';
    case 'Flatpak':
      return 'linux-flatpak';
    case 'RPM':
      return 'linux-rpm';
    case 'NSIS Installer (.exe)':
      return 'windows-exe';
    case 'Portable ZIP (.zip)':
      return 'windows-portable';
    case 'MSI Installer (.msi)':
      return 'windows-msi';
    case 'macOS Disk Image (.dmg)':
      return 'macos-dmg';
    case 'Archive (.tar.gz)':
    case 'Archive (.zip)':
      if (os === 'linux') return 'linux-archive';
      if (os === 'windows') return 'windows-archive';
      if (os === 'macos') return 'macos-archive';
      return 'other';
    default:
      return 'other';
  }
}

export function validateMetricPayload(input: unknown): MetricPayload | null {
  if (!input || typeof input !== 'object') return null;

  const candidate = input as Record<string, unknown>;
  const event = candidate.event;
  const label = candidate.label;

  if (typeof event !== 'string' || typeof label !== 'string') return null;
  if (event !== 'pageview' && event !== 'donate' && event !== 'download') return null;

  const allowedSet = ALLOWED_LABELS[event];
  if (!allowedSet.has(label)) return null;

  return { event, label };
}
