// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import snapshotRaw from '../../data/releases-snapshot.json' with { type: 'json' };
import { normalizeReleases } from './client.ts';
import type { GitHubReleaseRaw, ReleaseFetchResult } from './types.ts';

/**
 * Loads the verified, build-safe fallback release snapshot.
 * Runs through the exact same `normalizeReleases()` + URL allowlist + XSS sanitizer pipeline
 * as live GitHub API responses, ensuring `/download` never bakes an empty error page.
 */
export function loadFallbackSnapshot(): ReleaseFetchResult {
  const releases = normalizeReleases(snapshotRaw as readonly GitHubReleaseRaw[]);
  const latestPublishedAt = releases[0]?.publishedAt || new Date(0).toISOString();

  return {
    status: releases.length > 0 ? 'ok' : 'empty',
    releases,
    fetchedAt: latestPublishedAt,
    source: 'snapshot',
  };
}
