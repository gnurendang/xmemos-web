// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  ALLOWED_DOWNLOAD_PREFIX,
  classifyAsset,
  formatBytes,
  isTrustedDownloadUrl,
} from '../src/lib/github/classifier.ts';
import {
  CLIENT_FRESH_TTL_MS,
  fetchGitHubReleases,
  isResultNewer,
  normalizeReleases,
  shouldBackgroundRevalidate,
} from '../src/lib/github/client.ts';
import { renderSafeReleaseNotes } from '../src/lib/github/markdown.ts';
import { detectVisitorOs } from '../src/lib/github/os-detect.ts';
import { loadFallbackSnapshot } from '../src/lib/github/snapshot.ts';
import type {
  GitHubReleaseAssetRaw,
  GitHubReleaseRaw,
  ReleaseFetchResult,
} from '../src/lib/github/types.ts';

function makeAsset(name: string, urlOverride?: string): GitHubReleaseAssetRaw {
  return {
    id: Math.floor(Math.random() * 100000),
    name,
    size: 13_084_104,
    download_count: 42,
    content_type: 'application/octet-stream',
    browser_download_url: urlOverride ?? `${ALLOWED_DOWNLOAD_PREFIX}v1.0.2/${name}`,
    updated_at: '2026-12-07T23:01:01Z',
  };
}

describe('GitHub Release Asset Classifier (Xmemos 4 Platforms)', () => {
  it('classifies Android, GNU/Linux, Windows, macOS, and verification files accurately', () => {
    const apkArm64 = classifyAsset(makeAsset('Xmemos-v1.0.2-android-arm64-v8a-release.apk'));
    assert.equal(apkArm64?.os, 'android');
    assert.equal(apkArm64?.format, 'Android APK (.apk)');
    assert.equal(apkArm64?.arch, 'arm64-v8a');
    assert.equal(apkArm64?.isRecommendedDefault, true);

    const apkArmv7 = classifyAsset(makeAsset('Xmemos-v1.0.2-android-armeabi-v7a-release.apk'));
    assert.equal(apkArmv7?.os, 'android');
    assert.equal(apkArmv7?.arch, 'armeabi-v7a');

    const apkUniversal = classifyAsset(makeAsset('Xmemos-v1.0.2-android-universal-release.apk'));
    assert.equal(apkUniversal?.os, 'android');
    assert.equal(apkUniversal?.arch, 'universal');

    const idsig = classifyAsset(makeAsset('Xmemos-v1.0.2-android-arm64-v8a-release.apk.idsig'));
    assert.equal(idsig?.os, 'verification');
    assert.equal(idsig?.format, 'APK v4 Signature (.idsig)');

    const signingCert = classifyAsset(makeAsset('Xmemos-v1.0.2-SIGNING-CERT.txt'));
    assert.equal(signingCert?.os, 'verification');
    assert.equal(signingCert?.format, 'Signing Certificate');

    const sha = classifyAsset(makeAsset('Xmemos-v1.0.2-SHA256SUMS.txt'));
    assert.equal(sha?.os, 'verification');
    assert.equal(sha?.format, 'SHA256 Checksums');

    const appImage = classifyAsset(makeAsset('Xmemos-v1.0.2-linux-x86_64.AppImage'));
    assert.equal(appImage?.os, 'linux');
    assert.equal(appImage?.format, 'AppImage');
    assert.equal(appImage?.arch, 'x86_64');

    const flatpakArm = classifyAsset(makeAsset('Xmemos-v1.0.2-linux-aarch64.flatpak'));
    assert.equal(flatpakArm?.os, 'linux');
    assert.equal(flatpakArm?.format, 'Flatpak');
    assert.equal(flatpakArm?.arch, 'arm64');

    const nsis = classifyAsset(makeAsset('Xmemos-v1.0.2-windows-x64-setup.exe'));
    assert.equal(nsis?.os, 'windows');
    assert.equal(nsis?.format, 'NSIS Installer (.exe)');
    assert.equal(nsis?.arch, 'x86_64');

    const portable = classifyAsset(makeAsset('Xmemos-v1.0.2-windows-x64-portable.zip'));
    assert.equal(portable?.os, 'windows');
    assert.equal(portable?.format, 'Portable ZIP (.zip)');
    assert.equal(portable?.arch, 'x86_64');

    const dmgArm = classifyAsset(makeAsset('Xmemos-v1.0.2-macos-arm64.dmg'));
    assert.equal(dmgArm?.os, 'macos');
    assert.equal(dmgArm?.format, 'macOS Disk Image (.dmg)');
    assert.equal(dmgArm?.arch, 'arm64');

    const dmgX64 = classifyAsset(makeAsset('Xmemos-v1.0.2-macos-x64.dmg'));
    assert.equal(dmgX64?.os, 'macos');
    assert.equal(dmgX64?.format, 'macOS Disk Image (.dmg)');
    assert.equal(dmgX64?.arch, 'x86_64');
  });

  it('rejects untrusted external download URLs', () => {
    assert.equal(isTrustedDownloadUrl('https://evil.example/xmemos.apk'), false);
    const rejected = classifyAsset(
      makeAsset('Xmemos.apk', 'https://evil.example/Xmemos.apk'),
    );
    assert.equal(rejected, null);
  });

  it('formats byte sizes cleanly', () => {
    assert.equal(formatBytes(512), '512 B');
    assert.equal(formatBytes(2048), '2.0 KiB');
    assert.equal(formatBytes(15_728_640), '15.0 MiB');
  });
});

describe('Safe GFM Release Notes Renderer', () => {
  it('escapes script tags and blocks javascript: URLs', () => {
    const dirty =
      '## Highlights\n- Fixed <script>alert(1)</script>\n- [Click](javascript:alert(2))\n- [Safe](https://github.com/gnurendang/xmemos)';
    const html = renderSafeReleaseNotes(dirty);
    assert.equal(html.includes('<script>'), false);
    assert.equal(html.includes('javascript:'), false);
    assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
    assert.equal(html.includes('href="https://github.com/gnurendang/xmemos"'), true);
  });

  it('renders GFM tables, fenced code blocks with # comments, h4, blockquotes, hr, and italic', () => {
    const gfm = [
      '#### SHA256 Checksums (`Xmemos-v1.0.2-SHA256SUMS.txt`)',
      '',
      '| File | OS | Format |',
      '| :--- | :---: | ---: |',
      '| `Xmemos-v1.0.2-linux-x86_64.AppImage` | GNU/Linux | AppImage |',
      '',
      '> **Note:** Verify checksums before *"installing"* any binary.',
      '',
      '---',
      '',
      '```bash',
      '# GNU/Linux',
      'sha256sum --check Xmemos-v1.0.2-SHA256SUMS.txt',
      '```',
    ].join('\n');

    const html = renderSafeReleaseNotes(gfm);
    assert.equal(html.includes('<h5 '), true);
    assert.equal(html.includes('<table '), true);
    assert.equal(html.includes('overflow-x-auto'), true);
    assert.equal(html.includes('<blockquote '), true);
    assert.equal(html.includes('<em class="italic text-slate-700">&quot;installing&quot;</em>'), true);
    assert.equal(html.includes('<hr '), true);
    assert.equal(html.includes('<pre '), true);
    assert.equal(html.includes('# GNU/Linux\nsha256sum --check Xmemos-v1.0.2-SHA256SUMS.txt'), true);
  });
});

describe('GitHub Releases Client, 2-Minute SWR Cache & Snapshot Fallback', () => {
  it('handles 0 published releases cleanly as status "empty"', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } });

    const res = await fetchGitHubReleases({ fetchImpl: mockFetch });
    assert.equal(res.status, 'empty');
    assert.equal(res.releases.length, 0);
  });

  it('handles HTTP 403 rate limit cleanly as status "error"', async () => {
    const mockFetch: typeof fetch = async () => new Response('rate limit', { status: 403 });
    const res = await fetchGitHubReleases({ fetchImpl: mockFetch });
    assert.equal(res.status, 'error');
    assert.match(res.errorMessage ?? '', /rate limit/i);
  });

  it('filters out draft releases and keeps valid published releases', () => {
    const raw: GitHubReleaseRaw[] = [
      {
        id: 1,
        tag_name: 'v0.9.0',
        name: 'Draft',
        body: '',
        draft: true,
        prerelease: false,
        published_at: '2026-12-01T00:00:00Z',
        html_url: 'https://github.com/gnurendang/xmemos/releases/tag/v0.9.0',
        assets: [],
      },
      {
        id: 2,
        tag_name: 'v1.0.2',
        name: 'Xmemos v1.0.2',
        body: '- Security hardening',
        draft: false,
        prerelease: false,
        published_at: '2026-12-07T23:01:01Z',
        html_url: 'https://github.com/gnurendang/xmemos/releases/tag/v1.0.2',
        assets: [makeAsset('Xmemos-v1.0.2-android-arm64-v8a-release.apk')],
      },
    ];
    const normalized = normalizeReleases(raw);
    assert.equal(normalized.length, 1);
    assert.equal(normalized[0]?.tagName, 'v1.0.2');
    assert.equal(normalized[0]?.totalDownloads, 42);
  });

  it('evaluates 2-minute background revalidation window accurately', () => {
    const now = Date.parse('2026-12-08T00:00:00Z');
    const fresh = new Date(now - 60 * 1000).toISOString();
    const stale = new Date(now - CLIENT_FRESH_TTL_MS - 1000).toISOString();

    assert.equal(CLIENT_FRESH_TTL_MS, 120_000);
    assert.equal(shouldBackgroundRevalidate(fresh, now), false);
    assert.equal(shouldBackgroundRevalidate(stale, now), true);
    assert.equal(shouldBackgroundRevalidate(undefined, now), true);
    assert.equal(shouldBackgroundRevalidate('not-a-date', now), true);
  });

  it('prioritizes newer release tag/ID (v1.0.2 over v1.0.0) immediately', () => {
    const relV100 = normalizeReleases([
      {
        id: 10,
        tag_name: 'v1.0.0',
        name: 'Xmemos v1.0.0',
        body: '',
        draft: false,
        prerelease: false,
        published_at: '2026-12-03T04:30:22Z',
        html_url: 'https://github.com/gnurendang/xmemos/releases/tag/v1.0.0',
        assets: [makeAsset('Xmemos-v1.0.0-linux-x86_64.AppImage')],
      },
    ]);

    const relV102 = normalizeReleases([
      {
        id: 11,
        tag_name: 'v1.0.2',
        name: 'Xmemos v1.0.2',
        body: '',
        draft: false,
        prerelease: false,
        published_at: '2026-12-07T23:01:01Z',
        html_url: 'https://github.com/gnurendang/xmemos/releases/tag/v1.0.2',
        assets: [makeAsset('Xmemos-v1.0.2-linux-x86_64.AppImage')],
      },
    ]);

    const olderBuild: ReleaseFetchResult = {
      status: 'ok',
      releases: relV100,
      fetchedAt: '2026-12-07T23:10:00Z',
      source: 'build',
    };
    const newerEdge: ReleaseFetchResult = {
      status: 'ok',
      releases: [...relV102, ...relV100],
      fetchedAt: '2026-12-07T23:05:00Z',
      source: 'edge',
    };

    assert.equal(isResultNewer(newerEdge, olderBuild), true);
    assert.equal(isResultNewer(olderBuild, newerEdge), false);
  });

  it('loads verified fallback snapshot with trusted Xmemos download URLs across all 4 platforms', () => {
    const snap = loadFallbackSnapshot();
    assert.equal(snap.status, 'ok');
    assert.equal(snap.source, 'snapshot');
    assert.ok(snap.releases.length >= 1);
    const latest = snap.releases[0];
    assert.ok(latest);
    assert.equal(latest.tagName, 'v1.0.5');
    const osSet = new Set(latest.assets.map((a) => a.os));
    assert.equal(osSet.has('android'), true);
    assert.equal(osSet.has('linux'), true);
    assert.equal(osSet.has('windows'), true);
    assert.equal(osSet.has('macos'), true);
    assert.equal(osSet.has('verification'), true);
    for (const rel of snap.releases) {
      for (const asset of rel.assets) {
        assert.equal(isTrustedDownloadUrl(asset.downloadUrl), true);
      }
    }
  });
});

describe('Visitor OS Detection', () => {
  it('detects Android before GNU/Linux, plus Windows and macOS accurately', () => {
    assert.equal(
      detectVisitorOs('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36'),
      'android',
    );
    assert.equal(detectVisitorOs('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'windows');
    assert.equal(detectVisitorOs('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)'), 'macos');
    assert.equal(detectVisitorOs('Mozilla/5.0 (X11; Linux x86_64)'), 'linux');
  });
});
