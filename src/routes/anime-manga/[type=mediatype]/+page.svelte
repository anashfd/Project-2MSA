<script lang="ts">
  import { page } from '$app/state';
  import HeroSpotlight from '#lib/components/HeroSpotlight.svelte';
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

  const spotlight = () => repository.spotlight?.(cfg.kind, cfg.origin) ?? Promise.resolve([]);
</script>

<h1 class="sr">{cfg.title}</h1>

{#key type}
  <HeroSpotlight load={spotlight}>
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
  </HeroSpotlight>

  <div class="layout">
    <MediaBrowser {type} />
    <TrendingList title="Trending now" load={trending} />
  </div>
{/key}

{#if cfg.kind === 'anime'}
  <ScheduleModal bind:open={scheduleOpen} />
{/if}

<style>
  /* page title for screen readers only; the hero carousel replaces the visible heading */
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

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
    background: rgba(10, 16, 32, 0.7); /* a bit darker so it reads over the banner */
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
    stroke: var(--text-dim);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
