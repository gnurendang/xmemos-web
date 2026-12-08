// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Config } from '@netlify/functions';
import { GITHUB_RELEASES_API, normalizeReleases } from '../../src/lib/github/client.ts';
import type { GitHubReleaseRaw, ReleaseFetchResult } from '../../src/lib/github/types.ts';

interface IsolateCacheEntry {
  readonly result: ReleaseFetchResult;
  readonly etag: string | null;
  readonly expiresAt: number;
}

const ISOLATE_TTL_MS = 120 * 1000;
const UPSTREAM_TIMEOUT_MS = 7000;

let isolateCache: IsolateCacheEntry | null = null;

function buildJsonResponse(
  result: ReleaseFetchResult,
  cacheStatus: 'HIT' | 'STALE' | 'MISS',
  etag?: string | null,
  noStore = false,
): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': noStore ? 'no-store' : 'no-cache, max-age=0, must-revalidate',
    'Netlify-CDN-Cache-Control': noStore ? 'no-store' : 'public, s-maxage=120',
    'X-XM-Cache': cacheStatus,
  };
  if (etag) {
    headers.ETag = etag;
  }
  return new Response(JSON.stringify(result), { status: 200, headers });
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { Allow: 'GET' } });
  }

  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get('refresh') === '1';

  if (!forceRefresh && isolateCache && Date.now() < isolateCache.expiresAt) {
    return buildJsonResponse(isolateCache.result, 'HIT', isolateCache.etag);
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'Xmemos-Website/1.0',
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  if (isolateCache?.etag) {
    headers['If-None-Match'] = isolateCache.etag;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(GITHUB_RELEASES_API, {
      headers,
      signal: controller.signal,
    });

    if (upstream.status === 304 && isolateCache) {
      const refreshed: ReleaseFetchResult = {
        ...isolateCache.result,
        fetchedAt: new Date().toISOString(),
        source: 'edge',
      };
      isolateCache = {
        result: refreshed,
        etag: isolateCache.etag,
        expiresAt: Date.now() + ISOLATE_TTL_MS,
      };
      return buildJsonResponse(refreshed, 'HIT', isolateCache.etag, forceRefresh);
    }

    if (!upstream.ok) {
      if (isolateCache) {
        return buildJsonResponse(isolateCache.result, 'STALE', isolateCache.etag, forceRefresh);
      }
      return new Response(
        JSON.stringify({ status: 'error', errorMessage: `Upstream HTTP ${upstream.status}` }),
        { status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } },
      );
    }

    const raw = (await upstream.json()) as unknown;
    if (!Array.isArray(raw)) {
      if (isolateCache) {
        return buildJsonResponse(isolateCache.result, 'STALE', isolateCache.etag, forceRefresh);
      }
      return new Response(
        JSON.stringify({ status: 'error', errorMessage: 'Invalid upstream payload' }),
        { status: 502, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } },
      );
    }

    const releases = normalizeReleases(raw as GitHubReleaseRaw[]);
    const etag = upstream.headers.get('etag');
    const result: ReleaseFetchResult = {
      status: releases.length > 0 ? 'ok' : 'empty',
      releases,
      fetchedAt: new Date().toISOString(),
      source: 'edge',
      etag,
    };

    isolateCache = {
      result,
      etag,
      expiresAt: Date.now() + ISOLATE_TTL_MS,
    };

    return buildJsonResponse(result, 'MISS', etag, forceRefresh);
  } catch {
    if (isolateCache) {
      return buildJsonResponse(isolateCache.result, 'STALE', isolateCache.etag, forceRefresh);
    }
    return new Response(
      JSON.stringify({ status: 'error', errorMessage: 'Upstream GitHub API unreachable' }),
      { status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } },
    );
  } finally {
    clearTimeout(timer);
  }
}

export const config: Config = {
  path: '/api/releases',
};
