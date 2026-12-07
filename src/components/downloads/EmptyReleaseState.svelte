<!--
  Xmemos — Official Website
  Copyright (C) 2026 Xmemos Contributors
  SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
  import PlatformIcon, { type PlatformIconName } from './PlatformIcon.svelte';

  interface Props {
    isChecking: boolean;
    onRefresh: () => void;
  }

  let { isChecking, onRefresh }: Props = $props();

  interface FormatBadgeItem {
    readonly label: string;
    readonly icon: PlatformIconName;
    readonly colorClass: string;
  }

  interface PlatformTarget {
    readonly os: string;
    readonly icon: PlatformIconName;
    readonly iconColor: string;
    readonly arch: string;
    readonly formatsText?: string;
    readonly linuxFormats?: readonly FormatBadgeItem[];
    readonly notes: string;
  }

  const targetMatrix: readonly PlatformTarget[] = [
    {
      os: 'Android',
      icon: 'android',
      iconColor: 'text-[#16794c]',
      arch: 'arm64-v8a, v7a, x86_64',
      formatsText: 'Signed APK (.apk)',
      notes: 'Android API 24 to 36, deterministic v2/v3 signed, 100% GMS-free, F-Droid ready.',
    },
    {
      os: 'GNU/Linux',
      icon: 'linux',
      iconColor: 'text-slate-800',
      arch: 'x86_64 & aarch64',
      linuxFormats: [
        { label: 'AppImage', icon: 'appimage', colorClass: 'text-[#3b6f8c]' },
        { label: 'Flatpak', icon: 'flatpak', colorClass: 'text-[#4a90d9]' },
      ],
      notes: 'Ubuntu 22.04 (glibc 2.35+) AppImage and sandboxed GNOME 51 Flatpak bundle.',
    },
    {
      os: 'Windows',
      icon: 'windows',
      iconColor: 'text-[#0078d4]',
      arch: 'x64',
      formatsText: 'NSIS (-setup.exe), Portable (.zip)',
      notes: 'Windows 10/11 offline installer and self-contained Portable Mode with ./data/ storage.',
    },
    {
      os: 'macOS',
      icon: 'macos',
      iconColor: 'text-slate-900',
      arch: 'arm64 & x64',
      formatsText: 'Disk Image (.dmg)',
      notes: 'Native offline macOS 12+ bundles for Apple Silicon and Intel Macs.',
    },
  ] as const;
</script>

<div class="space-y-12">
  <div class="border-y border-slate-200 py-8 text-center">
    <h2 class="text-xl font-bold tracking-tight text-slate-900">
      Releases Coming Soon
    </h2>
    <p class="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600">
      Official multi-platform packages are currently being prepared. Once published,
      installers, release notes, and verification checksums will appear here automatically.
    </p>
    <div class="mt-5">
      <button
        type="button"
        onclick={onRefresh}
        disabled={isChecking}
        class="btn btn-sm rounded-lg border-slate-300 bg-white font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-50"
      >
        {isChecking ? 'Checking...' : 'Check Again'}
      </button>
    </div>
  </div>

  <!-- Clean Responsive Platform Matrix with Official OS & Linux Distro Logos -->
  <div>
    <h3 class="text-base font-bold text-slate-900">Supported Platforms</h3>
    <p class="mt-1 text-sm text-slate-600">
      Every official release includes SHA-256 checksums, APK signing certificates, and SLSA build provenance.
    </p>

    <div class="mt-6 grid gap-8 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-4">
      {#each targetMatrix as target (target.os)}
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <h4 class="inline-flex items-center gap-2.5 font-semibold text-slate-900">
              <PlatformIcon name={target.icon} class={`h-5 w-5 ${target.iconColor}`} />
              <span>{target.os}</span>
            </h4>
            <span class="font-mono text-xs text-slate-600">{target.arch}</span>
          </div>

          {#if target.linuxFormats}
            <ul class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5 text-sm font-medium text-slate-700">
              {#each target.linuxFormats as fmt (fmt.label)}
                <li class="inline-flex items-center gap-1.5">
                  <PlatformIcon name={fmt.icon} class={`h-4 w-4 ${fmt.colorClass}`} />
                  <span>{fmt.label}</span>
                </li>
              {/each}
            </ul>
          {:else if target.formatsText}
            <p class="text-sm font-medium text-slate-700">{target.formatsText}</p>
          {/if}

          <p class="text-xs leading-relaxed text-slate-500">{target.notes}</p>
        </div>
      {/each}
    </div>
  </div>
</div>
