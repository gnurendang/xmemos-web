// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { OperatingSystem } from './types.ts';

export type VisitorOs = Exclude<OperatingSystem, 'verification' | 'other'>;

export function detectVisitorOs(userAgent?: string, platformHint?: string): VisitorOs {
  const source = `${platformHint ?? ''} ${userAgent ?? ''}`.toLowerCase();

  // Android User-Agents include "Linux"; check Android first before desktop GNU/Linux fallback.
  if (source.includes('android')) return 'android';
  if (source.includes('win')) return 'windows';
  if (source.includes('mac') || source.includes('darwin')) return 'macos';
  return 'linux';
}

export function getBrowserVisitorOs(): VisitorOs {
  if (typeof navigator === 'undefined') return 'linux';
  const navWithUad = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  return detectVisitorOs(navigator.userAgent, navWithUad.userAgentData?.platform);
}
