// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

export type OperatingSystem = 'android' | 'linux' | 'windows' | 'macos' | 'verification' | 'other';

export type Architecture =
  | 'arm64-v8a'
  | 'armeabi-v7a'
  | 'x86_64'
  | 'arm64'
  | 'universal'
  | 'unknown';

export type DistributionFormat =
  | 'Android APK (.apk)'
  | 'AppImage'
  | 'Flatpak'
  | 'DEB'
  | 'RPM'
  | 'NSIS Installer (.exe)'
  | 'Portable ZIP (.zip)'
  | 'MSI Installer (.msi)'
  | 'macOS Disk Image (.dmg)'
  | 'Archive (.tar.gz)'
  | 'Archive (.zip)'
  | 'SHA256 Checksums'
  | 'SHA512 Checksums'
  | 'Signing Certificate'
  | 'APK v4 Signature (.idsig)'
  | 'GPG Signature'
  | 'Other';

export interface GitHubReleaseAssetRaw {
  readonly id: number;
  readonly name: string;
  readonly size: number;
  readonly download_count: number;
  readonly content_type: string;
  readonly browser_download_url: string;
  readonly updated_at: string;
}

export interface GitHubReleaseRaw {
  readonly id: number;
  readonly tag_name: string;
  readonly name: string | null;
  readonly body: string | null;
  readonly draft: boolean;
  readonly prerelease: boolean;
  readonly published_at: string | null;
  readonly html_url: string;
  readonly assets: readonly GitHubReleaseAssetRaw[];
}

export interface ClassifiedAsset {
  readonly id: number;
  readonly name: string;
  readonly sizeBytes: number;
  readonly sizeFormatted: string;
  readonly downloadCount: number;
  readonly downloadUrl: string;
  readonly os: OperatingSystem;
  readonly format: DistributionFormat;
  readonly arch: Architecture;
  readonly description: string;
  readonly isRecommendedDefault: boolean;
}

export interface ReleaseEntry {
  readonly id: number;
  readonly tagName: string;
  readonly title: string;
  readonly publishedAt: string;
  readonly isPrerelease: boolean;
  readonly htmlUrl: string;
  readonly notesHtml: string;
  readonly assets: readonly ClassifiedAsset[];
  readonly totalDownloads: number;
}

export type ReleaseFetchStatus = 'ok' | 'empty' | 'error';

export type ReleaseDataSource = 'build' | 'edge' | 'live' | 'cache' | 'snapshot';

export interface ReleaseFetchResult {
  readonly status: ReleaseFetchStatus;
  readonly releases: readonly ReleaseEntry[];
  readonly fetchedAt: string;
  readonly source: ReleaseDataSource;
  readonly etag?: string | null;
  readonly errorMessage?: string;
}
