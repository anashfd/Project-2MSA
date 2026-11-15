<script lang="ts">
  import { page } from '$app/state';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import MediaSection from '$lib/components/MediaSection.svelte';
  import { repository } from '$lib/core/repository';
  import { currentSeason } from '$lib/core/season';
  import type { BrowseOptions, MediaKind, MediaOrigin } from '$lib/core/types';

  const PER_ROW = 20;

  const TYPES: Record<string, { title: string; kind: MediaKind; origin?: MediaOrigin }> = {
    anime: { title: 'Anime', kind: 'anime' },
    manga: { title: 'Manga', kind: 'manga', origin: 'jp' },
    manhwa: { title: 'Manhwa', kind: 'manga', origin: 'kr' },
    manhua: { title: 'Manhua', kind: 'manga', origin: 'cn' }
  };

  let type = $derived(page.params.type ?? 'anime');
  let cfg = $derived(TYPES[type] ?? TYPES.anime);

  const { season, year } = currentSeason();
  const seasonLabel = `${season.charAt(0).toUpperCase()}${season.slice(1)} ${year}`;

  function fetcher(extra: BrowseOptions) {
    return () =>
      repository.browse([cfg.kind], undefined, {
        page: 1,
        perPage: PER_ROW,
        origin: cfg.origin,
        ...extra
      });
  }

  const latest = () =>
    repository.latestEpisodes?.({ perPage: 30, days: 7 }) ?? Promise.resolve([]);
  const popularSeason = fetcher({ sort: 'popular', season, seasonYear: year });
  const trendingNow = fetcher({ sort: 'trending', releasing: true });
  const popularNow = fetcher({ sort: 'popular', releasing: true });
  const upcoming = fetcher({ sort: 'popular', upcoming: true });
</script>

<PageHeader eyebrow="Anime & Manga" title={cfg.title} />

{#key type}
  {#if cfg.kind === 'anime'}
    <MediaSection title="Latest episodes" hint="Aired in the last 7 days" load={latest} />
    <MediaSection title="Popular this season" hint={seasonLabel} load={popularSeason} />
  {:else}
    <MediaSection title="Trending now" hint="Currently publishing" load={trendingNow} />
    <MediaSection title="Popular right now" hint="Currently publishing" load={popularNow} />
  {/if}
  <MediaSection title="Upcoming" hint="Most anticipated" load={upcoming} />
{/key}