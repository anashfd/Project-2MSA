<script lang="ts">
  import { page } from '$app/state';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import MediaBrowser from '#lib/components/MediaBrowser.svelte';
  import TrendingList from '#lib/components/TrendingList.svelte';
  import ScheduleModal from '#lib/components/ScheduleModal.svelte';
  import { repository } from '#lib/core/repository.ts';
  import { MEDIA_TYPES } from '#lib/core/display.ts';

  let type = $derived(page.params.type ?? 'anime');
  let cfg = $derived(MEDIA_TYPES[type] ?? MEDIA_TYPES.anime);
  let scheduleOpen = $state(false);

  const trending = () =>
    repository.browse([cfg.kind], undefined, {
      page: 1,
      perPage: 10,
      sort: 'trending',
      releasing: true,
      origin: cfg.origin
    });
</script>

<PageHeader eyebrow="Anime & Manga" title={cfg.title}>
  {#snippet actions()}
    {#if cfg.kind === 'anime'}
      <button class="sched" onclick={() => (scheduleOpen = true)}>
        <svg viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        Schedule
      </button>
    {/if}
  {/snippet}
</PageHeader>

{#key type}
  <div class="layout">
    <MediaBrowser {type} />
    <TrendingList title="Trending now" load={trending} />
  </div>
{/key}

{#if cfg.kind === 'anime'}
  <ScheduleModal bind:open={scheduleOpen} />
{/if}

<style>
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 28px;
    align-items: start;
  }
  @media (max-width: 1180px) {
    .layout { grid-template-columns: minmax(0, 1fr); }
  }

  .sched {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--tint);
    color: var(--soft);
    font-size: 0.85rem;
    font-weight: 700;
    transition: transform 0.2s;
  }
  .sched:hover { transform: translateY(-2px); }
  .sched svg {
    width: 17px;
    height: 17px;
    fill: none;
    stroke: var(--accent);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
