<!--
  Xmemos — Official Website
  Copyright (C) 2026 Xmemos Contributors
  SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import {
    fetchReleasesSmart,
    isResultNewer,
    readCachedReleases,
    shouldBackgroundRevalidate,
    writeCachedReleases,
  } from '@/lib/github/client';
  import { getBrowserVisitorOs, type VisitorOs } from '@/lib/github/os-detect';
  import type { ClassifiedAsset, OperatingSystem, ReleaseEntry, ReleaseFetchResult } from '@/lib/github/types';
  import AssetRow from './AssetRow.svelte';
  import VerifyDrawer from './VerifyDrawer.svelte';
  import EmptyReleaseState from './EmptyReleaseState.svelte';
  import PlatformIcon from './PlatformIcon.svelte';

  interface Props {
    initialData: ReleaseFetchResult;
  }

  let { initialData }: Props = $props();

  let data = $state<ReleaseFetchResult>(initialData);
  let selectedTag = $state<string>(initialData.releases[0]?.tagName ?? '');
  let userPickedVersion = $state<boolean>(false);
  let activeOs = $state<VisitorOs>('android');
  let showPrereleases = $state<boolean>(true);
  let isRefreshing = $state<boolean>(false);
  let refreshNotice = $state<string>('');

  const visibleReleases = $derived(
    showPrereleases ? data.releases : data.releases.filter((r) => !r.isPrerelease),
  );

  const selectedRelease = $derived<ReleaseEntry | undefined>(
    visibleReleases.find((r) => r.tagName === selectedTag) ?? visibleReleases[0],
  );

  $effect(() => {
    if (selectedRelease && selectedTag !== selectedRelease.tagName) {
      selectedTag = selectedRelease.tagName;
    }
  });

  const osTabs: readonly { readonly id: VisitorOs; readonly label: string }[] = [
    { id: 'android', label: 'Android' },
    { id: 'linux', label: 'GNU/Linux' },
    { id: 'windows', label: 'Windows' },
    { id: 'macos', label: 'macOS' },
  ];

  function assetsForOs(release: ReleaseEntry, os: OperatingSystem): readonly ClassifiedAsset[] {
    return release.assets.filter((asset) => asset.os === os);
  }

  const currentOsAssets = $derived(
    selectedRelease ? assetsForOs(selectedRelease, activeOs) : [],
  );

  const otherAssets = $derived(
    selectedRelease ? assetsForOs(selectedRelease, 'other') : [],
  );

  const verificationAssets = $derived(
    selectedRelease ? assetsForOs(selectedRelease, 'verification') : [],
  );

  const showTagSuffix = $derived(
    selectedRelease ? !selectedRelease.title.includes(selectedRelease.tagName) : false,
  );

  function formatDate(iso: string): string {
    if (!iso) return 'Unknown date';
    try {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function applyFreshReleases(next: ReleaseFetchResult, forceSelectLatest: boolean): void {
    const prevTopTag = data.releases[0]?.tagName ?? '';
    const nextTopTag = next.releases[0]?.tagName ?? '';
    data = next;

    // Auto-advance to the newest published release unless the user explicitly selected an older version.
    if (
      nextTopTag &&
      (forceSelectLatest || !selectedTag || (!userPickedVersion && nextTopTag !== prevTopTag))
    ) {
      selectedTag = nextTopTag;
    }
  }

  /**
   * Revalidates releases via Edge-cached `/api/releases` (with local dev fallback).
   * - `silent = true`: runs invisibly in background without flipping `isRefreshing` or showing errors.
   * - `silent = false`: triggered by explicit user click on "Refresh"; never wipes valid rendered releases on failure.
   */
  async function syncReleases(options: { force: boolean; silent: boolean }): Promise<void> {
    if (isRefreshing) return;
    if (!options.silent) {
      isRefreshing = true;
      refreshNotice = '';
    }

    try {
      const fresh = await fetchReleasesSmart({ forceRefresh: options.force });
      if (fresh.status === 'ok' || fresh.status === 'empty') {
        if (options.force || isResultNewer(fresh, data) || data.releases.length === 0) {
          if (options.force) userPickedVersion = false;
          applyFreshReleases(fresh, options.force);
        }
        refreshNotice = '';
      } else if (!options.silent) {
        if (data.releases.length === 0) {
          data = fresh;
        } else {
          refreshNotice = 'Could not check for newer releases right now. Showing latest verified builds.';
        }
      }
    } finally {
      if (!options.silent) {
        isRefreshing = false;
      }
    }
  }

  function handleVersionSelect(event: Event): void {
    const target = event.currentTarget as HTMLSelectElement;
    selectedTag = target.value;
    userPickedVersion = true;
  }

  function selectOlderVersion(tagName: string): void {
    selectedTag = tagName;
    userPickedVersion = true;
  }

  onMount(() => {
    activeOs = getBrowserVisitorOs();

    // 1. Reconcile SSG initialData with persistent localStorage cache in 0ms (zero network).
    const cached = readCachedReleases();
    if (cached && isResultNewer(cached.result, data)) {
      applyFreshReleases({ ...cached.result, source: 'cache' }, false);
    } else if (data.status === 'ok' && data.source === 'build') {
      // Fresh event-driven SSG deploy wins immediately and warms localStorage.
      writeCachedReleases(data);
    }

    // 2. Silently revalidate in background if active data is older than 2 minutes or came from snapshot/error.
    const revalidateIfStale = (): void => {
      const needsSync =
        data.status === 'error' ||
        data.source === 'snapshot' ||
        shouldBackgroundRevalidate(data.fetchedAt);
      if (needsSync) {
        void syncReleases({ force: false, silent: true });
      }
    };

    revalidateIfStale();

    const onVisibilityChange = (): void => {
      if (document.visibilityState === 'visible') {
        revalidateIfStale();
      }
    };

    // Handle Android Chrome/Brave bfcache restore where onMount() does not re-run.
    const onPageShow = (event: PageTransitionEvent): void => {
      if (event.persisted) {
        revalidateIfStale();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', onPageShow);
    };
  });
</script>

<div class="space-y-7 sm:space-y-8">
  {#if data.status === 'error' && data.releases.length === 0}
    <div role="alert" class="border-y border-amber-200 bg-amber-50/60 px-5 py-6 text-center text-sm text-amber-950">
      <p class="font-semibold">Unable to load releases right now.</p>
      <p class="mt-1 text-amber-900/80">Please wait a moment and try checking again.</p>
      <button
        type="button"
        onclick={() => syncReleases({ force: true, silent: false })}
        disabled={isRefreshing}
        class="btn btn-sm mt-4 min-h-[44px] rounded-lg border-amber-300 bg-white text-amber-950 hover:bg-amber-50 sm:min-h-0"
      >
        {isRefreshing ? 'Checking...' : 'Retry'}
      </button>
    </div>
  {:else if data.releases.length === 0}
    <EmptyReleaseState
      isChecking={isRefreshing}
      onRefresh={() => syncReleases({ force: true, silent: false })}
    />
  {:else if selectedRelease}
    <!-- Clean Inline Version Toolbar -->
    <div class="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
      <div>
        <div class="flex flex-wrap items-baseline gap-2.5">
          <h2 class="text-xl font-extrabold tracking-tight text-slate-900">{selectedRelease.title}</h2>
          {#if showTagSuffix}
            <span class="font-mono text-sm font-medium text-slate-600">{selectedRelease.tagName}</span>
          {/if}
        </div>
        <p class="mt-1 text-xs text-slate-600">
          Released {formatDate(selectedRelease.publishedAt)} &middot;
          {selectedRelease.isPrerelease ? 'Pre-release' : 'Stable'} &middot;
          GNU AGPL-3.0-or-later
        </p>
        {#if refreshNotice}
          <p role="status" class="mt-1.5 text-xs text-amber-800">{refreshNotice}</p>
        {/if}
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <label class="flex items-center gap-2 text-xs text-slate-600">
          <span>Version</span>
          <select
            value={selectedTag}
            onchange={handleVersionSelect}
            class="select select-sm select-bordered min-h-[36px] border-slate-300 bg-white font-mono text-xs text-slate-800 focus-visible:outline-2 focus-visible:outline-[#0a84ff]"
            aria-label="Select Xmemos version"
          >
            {#each visibleReleases as rel (rel.id)}
              <option value={rel.tagName}>
                {rel.tagName}{rel.isPrerelease ? ' (Pre-release)' : ''}
              </option>
            {/each}
          </select>
        </label>

        <label class="flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs text-slate-600">
          <input type="checkbox" bind:checked={showPrereleases} class="checkbox checkbox-xs border-slate-400" />
          <span>Pre-releases</span>
        </label>

        <button
          type="button"
          onclick={() => syncReleases({ force: true, silent: false })}
          disabled={isRefreshing}
          class="btn btn-ghost btn-xs min-h-[36px] text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0a84ff]"
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
    </div>

    <!-- Clean Underline OS Tabs with Official OS Logos (WCAG AA Contrast & 44px Mobile Tap Height) -->
    <div role="tablist" aria-label="Select operating system" class="flex flex-wrap gap-x-5 gap-y-1 border-b border-slate-200 sm:gap-x-6">
      {#each osTabs as tab (tab.id)}
        {@const count = assetsForOs(selectedRelease, tab.id).length}
        <button
          type="button"
          role="tab"
          aria-selected={activeOs === tab.id}
          onclick={() => (activeOs = tab.id)}
          class={`-mb-px inline-flex min-h-[44px] items-center gap-2 border-b-2 px-0.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff] ${
            activeOs === tab.id
              ? 'border-[#0a84ff] text-slate-900'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <PlatformIcon name={tab.id} class="h-4 w-4 shrink-0" />
          <span>{tab.label}</span>
          <span class="font-mono text-xs text-slate-500">({count})</span>
        </button>
      {/each}
    </div>

    <!-- Clean Divided Installer List (Equal-Footing Quiet Chrome) -->
    <div>
      {#if currentOsAssets.length > 0}
        <div class="divide-y divide-slate-200">
          {#each currentOsAssets as asset (asset.id)}
            <AssetRow {asset} />
          {/each}
        </div>
      {:else}
        <p class="py-6 text-sm text-slate-600">
          No pre-built packages for this operating system in
          <span class="font-mono text-slate-800">{selectedRelease.tagName}</span>.
        </p>
      {/if}

      {#if otherAssets.length > 0}
        <div class="mt-6 border-t border-slate-200 pt-5">
          <h3 class="text-sm font-semibold text-slate-800">Other Files</h3>
          <div class="mt-2 divide-y divide-slate-200">
            {#each otherAssets as asset (asset.id)}
              <AssetRow {asset} />
            {/each}
          </div>
        </div>
      {/if}
    </div>

    <!-- Collapsible Integrity Verification -->
    <VerifyDrawer {verificationAssets} tagName={selectedRelease.tagName} />

    <!-- Responsive Sanitized GFM Release Notes -->
    <section class="border-t border-slate-200 pt-6">
      <h3 class="text-base font-bold text-slate-900">Release Notes ({selectedRelease.tagName})</h3>
      <div class="mt-3 min-w-0">
        <!-- Safe: rendered by strict allowlist HTML-escaped GFM serializer in src/lib/github/markdown.ts -->
        {@html selectedRelease.notesHtml}
      </div>
    </section>

    <!-- Release History Table -->
    {#if visibleReleases.length > 1}
      <section class="border-t border-slate-200 pt-6">
        <h3 class="mb-3 text-base font-bold text-slate-900">Previous Versions</h3>
        <div class="overflow-x-auto">
          <table class="table table-sm w-full">
            <thead>
              <tr class="border-b border-slate-200 text-slate-600">
                <th class="pl-0 font-medium">Version</th>
                <th class="font-medium">Released</th>
                <th class="font-medium">Channel</th>
                <th class="pr-0 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {#each visibleReleases as rel (rel.id)}
                <tr class="border-b border-slate-100">
                  <td class="pl-0 font-mono font-semibold text-slate-900">{rel.tagName}</td>
                  <td class="text-slate-600">{formatDate(rel.publishedAt)}</td>
                  <td class="text-xs text-slate-600">{rel.isPrerelease ? 'Pre-release' : 'Stable'}</td>
                  <td class="pr-0 text-right">
                    <button
                      type="button"
                      onclick={() => selectOlderVersion(rel.tagName)}
                      class="btn btn-xs btn-ghost text-[#0a84ff]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </section>
    {/if}
  {:else}
    <!-- Explicit recovery state when only pre-releases exist and user unchecks Pre-releases -->
    <div class="border-y border-slate-200 py-8 text-center">
      <h2 class="text-xl font-bold tracking-tight text-slate-900">No stable releases yet</h2>
      <p class="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600">
        Only pre-release builds are currently published ({data.releases.length} available). Re-enable
        pre-releases to inspect and download them.
      </p>
      <div class="mt-5 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onclick={() => (showPrereleases = true)}
          class="btn btn-sm min-h-[44px] rounded-lg border-[#0a84ff] bg-[#0a84ff] text-white hover:border-[#0056d2] hover:bg-[#0056d2] sm:min-h-0"
        >
          Show Pre-releases
        </button>
        <label class="flex min-h-[44px] cursor-pointer items-center gap-1.5 text-xs text-slate-600 sm:min-h-0">
          <input type="checkbox" bind:checked={showPrereleases} class="checkbox checkbox-xs border-slate-400" />
          <span>Pre-releases</span>
        </label>
      </div>
    </div>
  {/if}
</div>
