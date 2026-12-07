<!--
  Xmemos — Official Website
  Copyright (C) 2026 Xmemos Contributors
  SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
  import type { ClassifiedAsset } from '@/lib/github/types';
  import { trackDownloadClick } from '@/lib/metrics/beacon';
  import PlatformIcon, { type PlatformIconName } from './PlatformIcon.svelte';

  interface Props {
    asset: ClassifiedAsset;
  }

  let { asset }: Props = $props();

  const iconMeta = $derived.by((): { name: PlatformIconName; colorClass: string } => {
    switch (asset.format) {
      case 'Android APK (.apk)':
        return { name: 'android', colorClass: 'text-[#16794c]' };
      case 'AppImage':
        return { name: 'appimage', colorClass: 'text-[#3b6f8c]' };
      case 'DEB':
        return { name: 'deb', colorClass: 'text-[#a81d33]' };
      case 'Flatpak':
        return { name: 'flatpak', colorClass: 'text-[#4a90d9]' };
      case 'RPM':
        return { name: 'rpm', colorClass: 'text-[#51a2da]' };
      case 'NSIS Installer (.exe)':
      case 'Portable ZIP (.zip)':
      case 'MSI Installer (.msi)':
        return { name: 'windows', colorClass: 'text-[#0078d4]' };
      case 'macOS Disk Image (.dmg)':
        return { name: 'macos', colorClass: 'text-slate-900' };
      default:
        if (asset.os === 'android') return { name: 'android', colorClass: 'text-[#16794c]' };
        if (asset.os === 'linux') return { name: 'linux', colorClass: 'text-slate-800' };
        if (asset.os === 'windows') return { name: 'windows', colorClass: 'text-[#0078d4]' };
        if (asset.os === 'macos') return { name: 'macos', colorClass: 'text-slate-900' };
        return { name: 'package', colorClass: 'text-slate-500' };
    }
  });

  const downloadAriaLabel = $derived(
    asset.arch !== 'unknown'
      ? `Download ${asset.format} (${asset.arch}, ${asset.sizeFormatted})`
      : `Download ${asset.format} (${asset.sizeFormatted})`,
  );
</script>

<div class="flex flex-col justify-between gap-3.5 py-4 sm:flex-row sm:items-center sm:gap-4">
  <div class="flex min-w-0 items-start gap-3.5">
    <div class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100/80">
      <PlatformIcon name={iconMeta.name} class={`h-5 w-5 ${iconMeta.colorClass}`} />
    </div>

    <div class="min-w-0 space-y-1">
      <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span class="font-semibold text-slate-900">{asset.format}</span>
        {#if asset.arch !== 'unknown'}
          <span class="font-mono text-xs text-slate-600">{asset.arch}</span>
        {/if}
        <span class="shrink-0 font-mono text-xs font-medium text-slate-600">
          &middot; {asset.sizeFormatted}
        </span>
      </div>
      <p class="text-xs leading-relaxed text-slate-600">{asset.description}</p>
      <p class="break-all font-mono text-[11px] leading-relaxed text-slate-500 sm:text-xs">
        {asset.name}
      </p>
    </div>
  </div>

  <a
    href={asset.downloadUrl}
    rel="noopener noreferrer"
    aria-label={downloadAriaLabel}
    onclick={() => trackDownloadClick(asset.os, asset.format)}
    class="btn min-h-[44px] w-full shrink-0 rounded-lg border-slate-300 bg-white text-slate-800 transition-colors hover:border-[#0a84ff] hover:bg-[#0a84ff] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff] sm:btn-sm sm:min-h-0 sm:w-auto"
  >
    <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
    <span>Download</span>
  </a>
</div>
