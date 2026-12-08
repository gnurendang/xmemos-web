<!--
  Xmemos — Official Website
  Copyright (C) 2026 Xmemos Contributors
  SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
  import type { ClassifiedAsset } from '@/lib/github/types';

  interface Props {
    verificationAssets: readonly ClassifiedAsset[];
    tagName: string;
  }

  let { verificationAssets, tagName }: Props = $props();
  let copiedCommand = $state<string | null>(null);

  const sha256File = $derived(
    verificationAssets.find((a) => a.format === 'SHA256 Checksums')?.name ??
      `Xmemos-${tagName}-SHA256SUMS.txt`,
  );

  const sha256Cmd = $derived(`sha256sum --ignore-missing -c ${sha256File}`);
  const apkVerifyCmd = $derived(
    `apksigner verify --print-certs Xmemos-${tagName}-android-arm64-v8a-release.apk`,
  );

  async function copyCommand(cmd: string): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(cmd);
      copiedCommand = cmd;
      setTimeout(() => {
        if (copiedCommand === cmd) copiedCommand = null;
      }, 2000);
    } catch {
      // Clipboard API unavailable in insecure context.
    }
  }
</script>

<details class="group min-w-0 border-t border-slate-200 pt-5">
  <summary class="flex cursor-pointer list-none items-center justify-between gap-4 py-1 text-sm font-semibold text-slate-900">
    <span class="min-w-0">Verify checksums &amp; APK signing certificate ({tagName})</span>
    <span class="shrink-0 text-xs font-normal text-slate-500 group-open:hidden">Show commands</span>
    <span class="hidden shrink-0 text-xs font-normal text-slate-500 group-open:inline">Hide</span>
  </summary>

  <div class="mt-4 min-w-0 space-y-4">
    {#if verificationAssets.length > 0}
      <div class="flex min-w-0 flex-wrap gap-2">
        {#each verificationAssets as item (item.id)}
          <a
            href={item.downloadUrl}
            rel="noopener noreferrer"
            class="inline-flex max-w-full items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-[11px] leading-snug break-all text-slate-700 transition-colors hover:border-[#0a84ff] hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff] sm:text-xs"
          >
            {item.name} ({item.sizeFormatted})
          </a>
        {/each}
      </div>
    {/if}

    <div class="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="min-w-0">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-slate-600">SHA-256 Checksum</span>
          <button
            type="button"
            onclick={() => copyCommand(sha256Cmd)}
            class="btn btn-ghost btn-xs shrink-0 text-slate-600 hover:text-slate-900"
          >
            {copiedCommand === sha256Cmd ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre class="mt-1.5 max-w-full overflow-x-auto rounded-lg bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-slate-100"><code>{sha256Cmd}</code></pre>
      </div>

      <div class="min-w-0">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-slate-600">Android APK Signing Certificate</span>
          <button
            type="button"
            onclick={() => copyCommand(apkVerifyCmd)}
            class="btn btn-ghost btn-xs shrink-0 text-slate-600 hover:text-slate-900"
          >
            {copiedCommand === apkVerifyCmd ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre class="mt-1.5 max-w-full overflow-x-auto rounded-lg bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-slate-100"><code>{apkVerifyCmd}</code></pre>
      </div>
    </div>
  </div>
</details>
