// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { DistributionFormat, OperatingSystem } from '@/lib/github/types.ts';
import {
  toDownloadMetricLabel,
  validateMetricPayload,
  type MetricEventType,
} from './schema.ts';

const ENDPOINT = '/api/metrics';

function isPrivacyOptOut(): boolean {
  if (typeof navigator === 'undefined') return true;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return navigator.doNotTrack === '1' || nav.globalPrivacyControl === true;
}

export function sendMetric(event: MetricEventType, label: string): void {
  if (typeof window === 'undefined' || isPrivacyOptOut()) return;

  const validated = validateMetricPayload({ event, label });
  if (!validated) return;

  const body = JSON.stringify(validated);

  try {
    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon(ENDPOINT, blob);
      return;
    }

    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });
  } catch {
    // Non-blocking: never disrupt navigation or downloads if metrics endpoint is absent.
  }
}

export function trackPageView(pathname: string): void {
  if (typeof window === 'undefined') return;
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const sessionKey = `xm_pv_${normalized}`;

  try {
    if (window.sessionStorage?.getItem(sessionKey)) return;
    window.sessionStorage?.setItem(sessionKey, '1');
  } catch {
    // Proceed without session deduplication if storage is disabled.
  }

  sendMetric('pageview', normalized);
}

export function trackDonateClick(via: 'trakteer-qr' | 'trakteer-button'): void {
  sendMetric('donate', via);
}

export function trackDownloadClick(os: OperatingSystem, format: DistributionFormat): void {
  sendMetric('download', toDownloadMetricLabel(os, format));
}
