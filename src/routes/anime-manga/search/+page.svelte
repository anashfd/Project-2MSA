<script lang="ts">
  import { untrack } from 'svelte';
  import FilterPills from '#lib/components/FilterPills.svelte';
  import MediaCard from '#lib/components/MediaCard.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import Dropdown from '#lib/components/Dropdown.svelte';
  import { repository } from '#lib/core/repository.ts';
  import { MEDIA_TYPES, pillsFor, dotFor, countLabel } from '#lib/core/display.ts';
  import type { Media, SortMode } from '#lib/core/types.ts';

  const PER_PAGE = 30;
  const types = ['Anime', 'Manga', 'Manhwa', 'Manhua'];
  const genres = [
    'Action', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy', 'Horror', 'Mahou Shoujo',
    'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life',
    'Sports', 'Supernatural', 'Thriller'
  ];
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: thisYear - 1988 }, (_, i) => thisYear + 1 - i);

  let query = $state('');
  let debounced = $state('');
  let type = $state('Anime');
  let genre = $state('');
  let year = $state('');
  let status = $state('');
  let sort = $state<SortMode>('popular');

  let items = $state<Media[]>([]);
  let loading = $state(false);
  let hasMore = $state(false);
  let error = $state('');
  let page = 1;
  let requestId = 0;

  async function load(reset: boolean) {
    const mine = ++requestId;
    if (reset) {
      page = 1;
      hasMore = false;
    }
    loading = true;
    error = '';
    try {
      const cfg = MEDIA_TYPES[type.toLowerCase()];
      const batch = await repository.browse([cfg.kind], debounced || undefined, {
        page,
        perPage: PER_PAGE,
        origin: cfg.origin,
        sort,
        genre: genre || undefined,
        year: year ? Number(year) : undefined,
        releasing: status === 'releasing',
        finished: status === 'finished',
        upcoming: status === 'upcoming'
      });
      if (mine !== requestId) return;
            if (reset) {
        items = batch;
      } else {
        const seen = new Set(items.map((m) => m.id));
        items = [...items, ...batch.filter((m) => !seen.has(m.id))];
      }
      hasMore = batch.length > 0;
    } catch (e) {
      if (mine !== requestId) return;
      error = e instanceof Error ? e.message : 'Failed to load';
    } finally {
      if (mine === requestId) loading = false;
    }
  }

  function loadMore() {
    page += 1;
    load(false);
  }

  // wait until the person stops typing
  $effect(() => {
    const q = query;
    const t = setTimeout(() => (debounced = q), 350);
    return () => clearTimeout(t);
  });

  // reload whenever a filter changes
  $effect(() => {
    void [debounced, type, genre, year, status, sort];
    untrack(() => load(true));
  });

  const any = { value: '', label: 'Any' };
  const genreOptions = [any, ...genres.map((g) => ({ value: g, label: g }))];
  const yearOptions = [any, ...years.map((y) => ({ value: String(y), label: String(y) }))];
  const statusOptions = [
    any,
    { value: 'releasing', label: 'Releasing' },
    { value: 'finished', label: 'Finished' },
    { value: 'upcoming', label: 'Upcoming' }
  ];
  const sortOptions: { value: SortMode; label: string }[] = [
    { value: 'popular', label: 'Popular' },
    { value: 'trending', label: 'Trending' },
    { value: 'newest', label: 'Newest' },
    { value: 'score', label: 'Top rated' },
    { value: 'match', label: 'Best match' }
  ];
</script>

<PageHeader title="Search" />

<input class="search" type="search" placeholder="Search titles…" bind:value={query} />
<FilterPills options={types} bind:value={type} />

<div class="filters">
  <div class="field">
    <span>Genre</span>
    <Dropdown label="Genre" options={genreOptions} bind:value={genre} />
  </div>
  <div class="field">
    <span>Year</span>
    <Dropdown label="Year" options={yearOptions} bind:value={year} />
  </div>
  <div class="field">
    <span>Status</span>
    <Dropdown label="Status" options={statusOptions} bind:value={status} />
  </div>
  <div class="field">
    <span>Sort</span>
    <Dropdown label="Sort" options={sortOptions} bind:value={sort} />
  </div>
</div>

<div class="grid" class:dim={loading}>
  {#each items as m (m.id)}
    <MediaCard
      title={m.title}
      cover={m.coverUrl ?? ''}
      subtitle={countLabel(m)}
      pills={pillsFor(m)}
      dot={dotFor(m)}
    />
  {/each}
</div>

{#if loading}
  <p class="status">Loading…</p>
{:else if error}
  <p class="status">Couldn't load titles: {error}</p>
{:else if items.length === 0}
  <p class="status">No results.</p>
{:else if hasMore}
  <button class="more" onclick={loadMore}>Load more</button>
{/if}

<style>
  .search {
    width: 100%;
    max-width: 520px;
    padding: 12px 16px;
    margin-bottom: 18px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--panel);
    color: inherit;
    font: inherit;
  }
  .search:focus { outline: none; border-color: var(--line); }
  .search::placeholder{ color: var(--text-dim) }

  .filters { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 28px; }
  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 0.7rem;
    color: var(--text-dim);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 24px 18px;
  }
  .status { opacity: 0.7; margin: 16px 0; }
  .more {
    display: block;
    margin: 28px auto;
    padding: 10px 28px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--panel);
    color: inherit;
    cursor: pointer;
  }
  .more:hover { border-color: var(--line); }
  .dim { opacity: 0.45; transition: opacity 0.15s; }
</style>
