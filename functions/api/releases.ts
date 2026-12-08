// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { GITHUB_RELEASES_API, normalizeReleases } from '../../src/lib/github/client.ts';
import type { GitHubReleaseRaw, ReleaseFetchResult } from '../../src/lib/github/types.ts';

interface CloudflarePagesEnv {
  readonly GITHUB_TOKEN?: string;
}

interface CloudflarePagesContext {
  readonly request: Request;
  readonly env: CloudflarePagesEnv;
  readonly waitUntil?: (promise: Promise<unknown>) => void;
}

interface IsolateCacheEntry {
  readonly result: ReleaseFetchResult;
  readonly etag: string | null;
  readonly expiresAt: number;
}

const ISOLATE_TTL_MS = 120 * 1000; // 2-minute edge isolate TTL (0 quota cost on GitHub 304)
const UPSTREAM_TIMEOUT_MS = 7000;

// Separate Browser Cache (never serve stale 24h Disk Cache on Android) from Cloudflare Edge CDN Cache (2 min HIT).
const BROWSER_CACHE_CONTROL = 'no-cache, max-age=0, must-revalidate';
const EDGE_CDN_CACHE_CONTROL = 'public, max-age=120';

// In-isolate memory cache guarantees fast hits even on *.pages.dev subdomains where caches.default may be bypassed.
let isolateCache: IsolateCacheEntry | null = null;

function getEdgeCache(): Cache | null {
  try {
    const cfCaches = caches as unknown as { default?: Cache };
    return cfCaches?.default ?? null;
  } catch {
    return null;
  }
}

function buildJsonResponse(
  result: ReleaseFetchResult,
  cacheStatus: 'HIT' | 'STALE' | 'MISS',
  etag?: string | null,
  noStore = false,
): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': noStore ? 'no-store' : BROWSER_CACHE_CONTROL,
    'Cloudflare-CDN-Cache-Control': noStore ? 'no-store' : EDGE_CDN_CACHE_CONTROL,
    'CDN-Cache-Control': noStore ? 'no-store' : EDGE_CDN_CACHE_CONTROL,
    'X-XM-Cache': cacheStatus,
  };
  if (etag) {
    headers.ETag = etag;
  }
  return new Response(JSON.stringify(result), { status: 200, headers });
}

export async function onRequestGet(context: CloudflarePagesContext): Promise<Response> {
  const { request, env, waitUntil } = context;
  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get('refresh') === '1';
  const now = Date.now();

  // 1. Fast path: in-isolate memory cache.
  if (!forceRefresh && isolateCache && now < isolateCache.expiresAt) {
    return buildJsonResponse(isolateCache.result, 'HIT', isolateCache.etag);
  }

  // 2. Second fast path: Cloudflare Edge Cache API (`caches.default`).
  const edgeCache = getEdgeCache();
  const cacheKeyUrl = new URL('/api/releases', url.origin).toString();
  const cacheKey = new Request(cacheKeyUrl, { method: 'GET' });

  if (!forceRefresh && edgeCache) {
    try {
      const cachedRes = await edgeCache.match(cacheKey);
      if (cachedRes) {
        const cloned = new Response(cachedRes.body, cachedRes);
        cloned.headers.set('Cache-Control', BROWSER_CACHE_CONTROL);
        cloned.headers.set('Cloudflare-CDN-Cache-Control', EDGE_CDN_CACHE_CONTROL);
        cloned.headers.set('CDN-Cache-Control', EDGE_CDN_CACHE_CONTROL);
        cloned.headers.set('X-XM-Cache', 'HIT');
        return cloned;
      }
    } catch {
      // Proceed to upstream fetch.
    }
  }

  // 3. Authenticated upstream GitHub Releases fetch with conditional ETag (0 rate-limit cost on 304).
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'Xmemos-Website/1.0',
  };

  if (env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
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
      const cacheableRes = buildJsonResponse(refreshed, 'HIT', isolateCache.etag, false);
      if (edgeCache) {
        const putOp = edgeCache.put(cacheKey, cacheableRes.clone()).catch(() => undefined);
        if (waitUntil) waitUntil(putOp);
      }
      return forceRefresh
        ? buildJsonResponse(refreshed, 'HIT', isolateCache.etag, true)
        : cacheableRes;
    }

    if (!upstream.ok) {
      if (isolateCache) {
        return buildJsonResponse(isolateCache.result, 'STALE', isolateCache.etag, forceRefresh);
      }
      return new Response(
        JSON.stringify({ status: 'error', errorMessage: `Upstream HTTP ${upstream.status}` }),
        {
          status: 503,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        },
      );
    }

    const raw = (await upstream.json()) as unknown;
    if (!Array.isArray(raw)) {
      if (isolateCache) {
        return buildJsonResponse(isolateCache.result, 'STALE', isolateCache.etag, forceRefresh);
      }
      return new Response(
        JSON.stringify({ status: 'error', errorMessage: 'Invalid upstream payload' }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        },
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

    const cacheableRes = buildJsonResponse(result, 'MISS', etag, false);
    if (edgeCache) {
      const putOp = edgeCache.put(cacheKey, cacheableRes.clone()).catch(() => undefined);
      if (waitUntil) waitUntil(putOp);
    }

    return forceRefresh ? buildJsonResponse(result, 'MISS', etag, true) : cacheableRes;
  } catch {
    if (isolateCache) {
      return buildJsonResponse(isolateCache.result, 'STALE', isolateCache.etag, forceRefresh);
    }
    return new Response(
      JSON.stringify({ status: 'error', errorMessage: 'Upstream GitHub API unreachable' }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      },
    );
  } finally {
    clearTimeout(timer);
  }
}

export function onRequest(): Response {
  return new Response(null, { status: 405, headers: { Allow: 'GET' } });
}
