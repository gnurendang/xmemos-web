// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type {
  Architecture,
  ClassifiedAsset,
  DistributionFormat,
  GitHubReleaseAssetRaw,
  OperatingSystem,
} from './types.ts';

export const ALLOWED_DOWNLOAD_PREFIX =
  'https://github.com/gnurendang/xmemos/releases/download/';

export const ALLOWED_RELEASE_PAGE_PREFIX =
  'https://github.com/gnurendang/xmemos/releases/';

export function isTrustedDownloadUrl(url: string): boolean {
  return url.startsWith(ALLOWED_DOWNLOAD_PREFIX);
}

export function isTrustedReleasePageUrl(url: string): boolean {
  return url.startsWith(ALLOWED_RELEASE_PAGE_PREFIX);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kib = bytes / 1024;
  if (kib < 1024) return `${kib.toFixed(1)} KiB`;
  const mib = kib / 1024;
  return `${mib.toFixed(1)} MiB`;
}

export function detectArchitecture(filename: string): Architecture {
  const lower = filename.toLowerCase();
  if (lower.includes('arm64-v8a')) return 'arm64-v8a';
  if (lower.includes('armeabi-v7a')) return 'armeabi-v7a';
  if (lower.includes('universal')) return 'universal';
  if (lower.includes('aarch64') || lower.includes('arm64')) return 'arm64';
  if (
    lower.includes('x86_64') ||
    lower.includes('amd64') ||
    lower.includes('x64') ||
    lower.includes('win64')
  ) {
    return 'x86_64';
  }
  return 'unknown';
}

interface FormatSpec {
  readonly os: OperatingSystem;
  readonly format: DistributionFormat;
  readonly description: string;
  readonly isRecommendedDefault: boolean;
}

function classifyFormat(filename: string): FormatSpec {
  const lower = filename.toLowerCase();

  // Check verification artifacts first so `.apk.idsig` is never misclassified as `.apk`.
  if (lower.endsWith('.apk.idsig') || lower.endsWith('.idsig')) {
    return {
      os: 'verification',
      format: 'APK v4 Signature (.idsig)',
      description: 'Android APK Signature Scheme v4 verification file',
      isRecommendedDefault: false,
    };
  }
  if (lower.includes('signing-cert')) {
    return {
      os: 'verification',
      format: 'Signing Certificate',
      description: 'Official Android release signing certificate fingerprint',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.asc') || lower.endsWith('.sig')) {
    return {
      os: 'verification',
      format: 'GPG Signature',
      description: 'Detached OpenPGP cryptographic signature',
      isRecommendedDefault: false,
    };
  }
  if (lower.includes('sha256')) {
    return {
      os: 'verification',
      format: 'SHA256 Checksums',
      description: 'SHA-256 integrity digest manifest for all release packages',
      isRecommendedDefault: false,
    };
  }
  if (lower.includes('sha512')) {
    return {
      os: 'verification',
      format: 'SHA512 Checksums',
      description: 'SHA-512 integrity digest manifest',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.apk')) {
    return {
      os: 'android',
      format: 'Android APK (.apk)',
      description: 'Deterministic v2/v3 signed, 100% GMS-free package for Android API 24 to 36',
      isRecommendedDefault: lower.includes('arm64-v8a'),
    };
  }
  if (lower.endsWith('.appimage')) {
    return {
      os: 'linux',
      format: 'AppImage',
      description: 'Portable offline GNU/Linux bundle (glibc 2.35+), run directly after chmod +x',
      isRecommendedDefault: true,
    };
  }
  if (lower.endsWith('.flatpak')) {
    return {
      os: 'linux',
      format: 'Flatpak',
      description: 'Sandboxed offline Flatpak bundle (GNOME 51 runtime) with native portal dialogs',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.deb')) {
    return {
      os: 'linux',
      format: 'DEB',
      description: 'Native package for Debian, Devuan, Ubuntu, MX Linux and derivatives',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.rpm')) {
    return {
      os: 'linux',
      format: 'RPM',
      description: 'Native package for Fedora, openSUSE and RHEL derivatives',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.exe')) {
    return {
      os: 'windows',
      format: 'NSIS Installer (.exe)',
      description: 'Offline lean NSIS LZMA installer for Windows 10/11 using OS WebView2 Runtime',
      isRecommendedDefault: true,
    };
  }
  if (lower.endsWith('.msi')) {
    return {
      os: 'windows',
      format: 'MSI Installer (.msi)',
      description: 'Windows Installer package for enterprise deployment',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.dmg')) {
    return {
      os: 'macos',
      format: 'macOS Disk Image (.dmg)',
      description: 'Native offline macOS 12+ disk image, drag Xmemos.app to Applications',
      isRecommendedDefault: true,
    };
  }
  if (lower.endsWith('.zip') && lower.includes('portable')) {
    return {
      os: 'windows',
      format: 'Portable ZIP (.zip)',
      description: 'Extract and run Xmemos.exe with self-contained ./data/ storage via portable.flag',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.tar.gz') || lower.endsWith('.tgz')) {
    const os: OperatingSystem = lower.includes('darwin') || lower.includes('macos')
      ? 'macos'
      : lower.includes('win')
        ? 'windows'
        : 'linux';
    return {
      os,
      format: 'Archive (.tar.gz)',
      description: 'Compressed tarball archive',
      isRecommendedDefault: false,
    };
  }
  if (lower.endsWith('.zip')) {
    const os: OperatingSystem = lower.includes('darwin') || lower.includes('macos')
      ? 'macos'
      : lower.includes('linux')
        ? 'linux'
        : 'windows';
    return {
      os,
      format: 'Archive (.zip)',
      description: 'Compressed ZIP archive',
      isRecommendedDefault: false,
    };
  }

  return {
    os: 'other',
    format: 'Other',
    description: 'Additional release artifact',
    isRecommendedDefault: false,
  };
}

export function classifyAsset(raw: GitHubReleaseAssetRaw): ClassifiedAsset | null {
  if (!isTrustedDownloadUrl(raw.browser_download_url)) {
    return null;
  }

  const spec = classifyFormat(raw.name);
  const arch = spec.os === 'verification' ? 'unknown' : detectArchitecture(raw.name);

  return {
    id: raw.id,
    name: raw.name,
    sizeBytes: raw.size,
    sizeFormatted: formatBytes(raw.size),
    downloadCount: raw.download_count,
    downloadUrl: raw.browser_download_url,
    os: spec.os,
    format: spec.format,
    arch,
    description: spec.description,
    isRecommendedDefault: spec.isRecommendedDefault,
  };
}
