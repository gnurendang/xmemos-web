// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  toDownloadMetricLabel,
  validateMetricPayload,
} from '../src/lib/metrics/schema.ts';

describe('Anonymous Metrics Allowlist Schema', () => {
  it('accepts valid pageview, donate, and Xmemos download payloads', () => {
    assert.deepEqual(validateMetricPayload({ event: 'pageview', label: '/' }), {
      event: 'pageview',
      label: '/',
    });
    assert.deepEqual(validateMetricPayload({ event: 'donate', label: 'trakteer-qr' }), {
      event: 'donate',
      label: 'trakteer-qr',
    });
    assert.deepEqual(validateMetricPayload({ event: 'download', label: 'android-apk' }), {
      event: 'download',
      label: 'android-apk',
    });
    assert.deepEqual(validateMetricPayload({ event: 'download', label: 'windows-portable' }), {
      event: 'download',
      label: 'windows-portable',
    });
  });

  it('rejects arbitrary, unknown, or SQL-injection payloads', () => {
    assert.equal(validateMetricPayload(null), null);
    assert.equal(validateMetricPayload({ event: 'pageview', label: '/admin' }), null);
    assert.equal(
      validateMetricPayload({ event: 'download', label: "android-apk'; DROP TABLE daily_metrics;--" }),
      null,
    );
    assert.equal(validateMetricPayload({ event: 'custom', label: 'anything' }), null);
  });

  it('maps OS and distribution format cleanly to metric labels', () => {
    assert.equal(toDownloadMetricLabel('android', 'Android APK (.apk)'), 'android-apk');
    assert.equal(toDownloadMetricLabel('linux', 'AppImage'), 'linux-appimage');
    assert.equal(toDownloadMetricLabel('linux', 'Flatpak'), 'linux-flatpak');
    assert.equal(toDownloadMetricLabel('windows', 'NSIS Installer (.exe)'), 'windows-exe');
    assert.equal(toDownloadMetricLabel('windows', 'Portable ZIP (.zip)'), 'windows-portable');
    assert.equal(toDownloadMetricLabel('macos', 'macOS Disk Image (.dmg)'), 'macos-dmg');
  });
});
