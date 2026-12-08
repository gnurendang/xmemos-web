// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { classifyAsset, isTrustedReleasePageUrl } from './classifier.ts';
import { renderSafeReleaseNotes } from './markdown.ts';
import type {
  ClassifiedAsset,
  GitHubReleaseRaw,
  ReleaseEntry,
  ReleaseFetchResult,
} from './types.ts';

export const GITHUB_OWNER = 'gnurendang';
export const GITHUB_REPO = 'xmemos';
export const GITHUB_RELEASES_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=20`;
export const EDGE_RELEASES_ENDPOINT = '/api/releases';

const CACHE_KEY = 'xm_gh_releases_v2';
export const CLIENT_FRESH_TTL_MS = 120 * 1000; // 2-minute fresh window aligned with Cloudflare Edge CDN TTL
export const CLIENT_MAX_STALE_MS = 7 * 24 * 60 * 60 * 1000; // 7-day offline/error backup

interface CachedPayload {
  readonly etag: string | null;
  readonly savedAt: number;
  readonly result: ReleaseFetchResult;
}

export function normalizeReleases(rawList: readonly GitHubReleaseRaw[]): ReleaseEntry[] {
  const entries: ReleaseEntry[] = [];

  for (const raw of rawList) {
    if (raw.draft) continue;
    if (!isTrustedReleasePageUrl(raw.html_url)) continue;

    const assets: ClassifiedAsset[] = [];
    for (const rawAsset of raw.assets ?? []) {
      const classified = classifyAsset(rawAsset);
      if (classified) assets.push(classified);
    }

    const totalDownloads = assets.reduce((sum, item) => sum + item.downloadCount, 0);

    entries.push({
      id: raw.id,
      tagName: raw.tag_name,
      title: raw.name && raw.name.trim().length > 0 ? raw.name.trim() : raw.tag_name,
      publishedAt: raw.published_at ?? '',
      isPrerelease: Boolean(raw.prerelease),
      htmlUrl: raw.html_url,
      notesHtml: renderSafeReleaseNotes(raw.body),
      assets,
      totalDownloads,
    });
  }

  return entries;
}

export interface FetchReleasesOptions {
  readonly token?: string;
  readonly forceRefresh?: boolean;
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
  readonly etag?: string | null;
}

function getClientStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? window.sessionStorage ?? null;
  } catch {
    return null;
  }
}

export function readCachedReleases(now = Date.now()): CachedPayload | null {
  const storage = getClientStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPayload;
    if (!parsed || typeof parsed.savedAt !== 'number' || !parsed.result) return null;
    if (now - parsed.savedAt > CLIENT_MAX_STALE_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeCachedReleases(result: ReleaseFetchResult, etag: string | null = null): void {
  if (result.status !== 'ok' && result.status !== 'empty') return;
  const storage = getClientStorage();
  if (!storage) return;
  try {
    const payload: CachedPayload = {
      etag: etag ?? result.etag ?? null,
      savedAt: Date.now(),
      result,
    };
    storage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

/**
 * Returns true if `fetchedAt` is older than `ttlMs` or invalid,
 * meaning a silent background revalidation is worthwhile.
 */
export function shouldBackgroundRevalidate(
  fetchedAt: string | undefined,
  now = Date.now(),
  ttlMs = CLIENT_FRESH_TTL_MS,
): boolean {
  if (!fetchedAt) return true;
  const ts = Date.parse(fetchedAt);
  if (!Number.isFinite(ts)) return true;
  return now - ts >= ttlMs;
}

/**
 * Determines whether `candidate` is strictly newer than `current`:
 * - A newer top release (`publishedAt` or new release ID) always wins immediately.
 * - Otherwise compares `fetchedAt` timestamps so fresh SSG deploys always beat older localStorage cache.
 */
export function isResultNewer(candidate: ReleaseFetchResult, current: ReleaseFetchResult): boolean {
  if (candidate.status === 'error') return false;
  if (current.status === 'error' || current.releases.length === 0) {
    return candidate.releases.length > 0;
  }
  if (current.source === 'snapshot' && candidate.source !== 'snapshot') {
    return true;
  }

  const candTop = candidate.releases[0];
  const currTop = current.releases[0];
  if (candTop && currTop && candTop.id !== currTop.id) {
    const candLatest = Date.parse(candTop.publishedAt ?? '');
    const currLatest = Date.parse(currTop.publishedAt ?? '');
    if (Number.isFinite(candLatest) && Number.isFinite(currLatest) && candLatest !== currLatest) {
      return candLatest > currLatest;
    }
    if (candidate.releases.length !== current.releases.length) {
      return candidate.releases.length > current.releases.length;
    }
  }

  const candTs = Date.parse(candidate.fetchedAt);
  const currTs = Date.parse(current.fetchedAt);
  if (Number.isFinite(candTs) && Number.isFinite(currTs) && candTs !== currTs) {
    return candTs > currTs;
  }

  return false;
}

function isValidEdgeReleasePayload(value: unknown): value is ReleaseFetchResult {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  return (
    (obj.status === 'ok' || obj.status === 'empty') &&
    Array.isArray(obj.releases) &&
    typeof obj.fetchedAt === 'string'
  );
}

/**
 * Smart browser-first fetcher:
 * 1. Returns fresh localStorage cache immediately unless `forceRefresh` is true.
 * 2. Queries same-origin `/api/releases` with `cache: 'no-store'` to bypass stale browser HTTP Disk Cache
 *    while still benefiting from Cloudflare Edge CDN caching (`Cloudflare-CDN-Cache-Control: public, max-age=120`).
 * 3. Falls back cleanly to direct GitHub Releases API (with ETag) only if `/api/releases` is unavailable.
 */
export async function fetchReleasesSmart(
  options: FetchReleasesOptions = {},
): Promise<ReleaseFetchResult> {
  const isBrowser = typeof window !== 'undefined';
  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8000;

  const cached = isBrowser ? readCachedReleases() : null;
  if (
    isBrowser &&
    !options.forceRefresh &&
    cached &&
    Date.now() - cached.savedAt < CLIENT_FRESH_TTL_MS
  ) {
    return { ...cached.result, source: 'cache' };
  }

  if (isBrowser) {
    const edgeUrl = options.forceRefresh
      ? `${EDGE_RELEASES_ENDPOINT}?refresh=1`
      : EDGE_RELEASES_ENDPOINT;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchFn(edgeUrl, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (response.ok) {
        const contentType = response.headers.get('content-type') ?? '';
        if (contentType.includes('application/json')) {
          const parsed = (await response.json()) as unknown;
          if (isValidEdgeReleasePayload(parsed)) {
            const edgeResult: ReleaseFetchResult = {
              ...parsed,
              source: 'edge',
            };
            writeCachedReleases(edgeResult, response.headers.get('etag') ?? parsed.etag ?? null);
            return edgeResult;
          }
        }
      }
    } catch {
      // Fall through cleanly to direct GitHub API fallback (e.g. local dev without Functions).
    } finally {
      clearTimeout(timer);
    }
  }

  return fetchGitHubReleases(options);
}

export async function fetchGitHubReleases(
  options: FetchReleasesOptions = {},
): Promise<ReleaseFetchResult> {
  const isBrowser = typeof window !== 'undefined';
  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8000;

  const cached = isBrowser ? readCachedReleases() : null;
  if (
    isBrowser &&
    !options.forceRefresh &&
    cached &&
    Date.now() - cached.savedAt < CLIENT_FRESH_TTL_MS
  ) {
    return { ...cached.result, source: 'cache' };
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const conditionalEtag = options.etag ?? (isBrowser ? cached?.etag : null);
  if (conditionalEtag) {
    headers['If-None-Match'] = conditionalEtag;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(GITHUB_RELEASES_API, {
      cache: isBrowser ? 'no-store' : undefined,
      headers,
      signal: controller.signal,
    });

    if (response.status === 304 && cached) {
      const refreshed: ReleaseFetchResult = {
        ...cached.result,
        fetchedAt: new Date().toISOString(),
        source: 'cache',
      };
      writeCachedReleases(refreshed, cached.etag);
      return refreshed;
    }

    if (!response.ok) {
      const rateLimited = response.status === 403 || response.status === 429;
      return {
        status: 'error',
        releases: [],
        fetchedAt: new Date().toISOString(),
        source: isBrowser ? 'live' : 'build',
        errorMessage: rateLimited
          ? 'GitHub API rate limit reached. Please retry in a few minutes.'
          : `GitHub API returned HTTP ${response.status}.`,
      };
    }

    const payload = (await response.json()) as unknown;
    if (!Array.isArray(payload)) {
      return {
        status: 'error',
        releases: [],
        fetchedAt: new Date().toISOString(),
        source: isBrowser ? 'live' : 'build',
        errorMessage: 'Unexpected response payload from GitHub Releases API.',
      };
    }

    const releases = normalizeReleases(payload as GitHubReleaseRaw[]);
    const etag = response.headers.get('etag');
    const result: ReleaseFetchResult = {
      status: releases.length > 0 ? 'ok' : 'empty',
      releases,
      fetchedAt: new Date().toISOString(),
      source: isBrowser ? 'live' : 'build',
      etag,
    };

    if (isBrowser) {
      writeCachedReleases(result, etag);
    }

    return result;
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Timed out while contacting GitHub Releases API.'
        : 'Unable to reach GitHub Releases API right now.';
    return {
      status: 'error',
      releases: [],
      fetchedAt: new Date().toISOString(),
      source: isBrowser ? 'live' : 'build',
      errorMessage: message,
    };
  } finally {
    clearTimeout(timer);
  }
}
