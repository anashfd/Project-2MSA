<script lang="ts">
  import { untrack } from 'svelte';
  import MediaCard from '#lib/components/MediaCard.svelte';
  import { repository } from '#lib/core/repository.ts';
  import { MEDIA_TYPES, pillsFor, dotFor, countLabel, ago } from '#lib/core/display.ts';
  import { currentSeason } from '#lib/core/season.ts';
  import type { Media } from '#lib/core/types.ts';

  let { type }: { type: string } = $props();

  const TABS = [
    { id: 'newest', label: 'Newest' },
    { id: 'popular', label: 'Popular' },
    { id: 'top', label: 'Top rated' },
    { id: 'upcoming', label: 'Upcoming' }
  ] as const;
  type TabId = (typeof TABS)[number]['id'];

  const PER_PAGE = 24;
  const { season, year } = currentSeason();

  const cfg = $derived(MEDIA_TYPES[type] ?? MEDIA_TYPES.anime);

  let tab = $state<TabId>('newest');
  let pageNo = $state(1);
  let items = $state<Media[]>([]);
  let loading = $state(true);
  let error = $state('');
  let hasNext = $state(false);
  let requestId = 0;

  function request(t: TabId, n: number): Promise<Media[]> {
    const { kind, origin } = cfg;
    const base = { page: n, perPage: PER_PAGE, origin };

    if (kind === 'anime') {
      if (t === 'newest') {
        return (
          repository.latestEpisodes?.({ page: n, perPage: PER_PAGE, days: 7 }) ?? Promise.resolve([])
        );
      }
      if (t === 'popular')
        return repository.browse(['anime'], undefined, { ...base, sort: 'popular', season, seasonYear: year });
      if (t === 'top')
        return repository.browse(['anime'], undefined, { ...base, sort: 'score', released: true });
      return repository.browse(['anime'], undefined, { ...base, sort: 'popular', upcoming: true });
    }

    if (t === 'newest')
      return repository.browse(['manga'], undefined, { ...base, sort: 'newest', releasing: true, released: true });
    if (t === 'popular')
      return repository.browse(['manga'], undefined, { ...base, sort: 'popular', releasing: true });
    if (t === 'top')
      return repository.browse(['manga'], undefined, { ...base, sort: 'score', released: true });
    return repository.browse(['manga'], undefined, { ...base, sort: 'popular', upcoming: true });
  }

  async function load(t: TabId, n: number) {
    const mine = ++requestId;
    loading = true;
    error = '';
    try {
      const list = await request(t, n);
      if (mine !== requestId) return;
      items = list;
      // latest-episode pages are de-duplicated, so they can come back shorter than a full page
      const latest = cfg.kind === 'anime' && t === 'newest';
      hasNext = list.length > 0 && (latest || list.length >= PER_PAGE);
    } catch (e) {
      if (mine !== requestId) return;
      error = e instanceof Error ? e.message : 'Failed to load';
    } finally {
      if (mine === requestId) loading = false;
    }
  }

  $effect(() => {
    const t = tab;
    const n = pageNo;
    untrack(() => load(t, n));
  });

  function selectTab(id: TabId) {
    tab = id;
    pageNo = 1;
  }

  function go(n: number) {
    pageNo = n;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
</script>

<section>
  <div class="bar">
    <div class="seg" role="tablist">
      {#each TABS as t (t.id)}
        <button role="tab" aria-selected={tab === t.id} class:on={tab === t.id} onclick={() => selectTab(t.id)}>
          {t.label}
        </button>
      {/each}
    </div>

    <div class="seg pager">
      <button aria-label="Previous page" disabled={pageNo === 1 || loading} onclick={() => go(pageNo - 1)}>
        <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <span class="num">{pageNo}</span>
      <button aria-label="Next page" disabled={!hasNext || loading} onclick={() => go(pageNo + 1)}>
        <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
      </button>
    </div>
  </div>

  {#if loading}
    <div class="grid">
      {#each Array(12) as _, i (i)}
        <div>
          <div class="sk cover"></div>
          <div class="sk line"></div>
          <div class="sk line short"></div>
        </div>
      {/each}
    </div>
  {:else if error}
    <p class="status">Couldn't load: {error}</p>
    <button class="retry" onclick={() => load(tab, pageNo)}>Try again</button>
  {:else if items.length === 0}
    <p class="status">Nothing to show.</p>
  {:else}
    <div class="grid">
      {#each items as m (m.id + ':' + (m.latestEpisode ?? ''))}
        <MediaCard
          title={m.title}
          cover={m.coverUrl ?? ''}
          subtitle={m.airedAt ? ago(m.airedAt) : countLabel(m)}
          badge={m.latestEpisode ? `EP ${m.latestEpisode}` : undefined}
          pills={pillsFor(m)}
          dot={dotFor(m)}
        />
      {/each}
    </div>
  {/if}
</section>

<style>
  section { min-width: 0; }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 22px;
  }

  .seg {
    display: flex;
    align-items: stretch;
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    background: rgba(10, 16, 32, 0.5);
  }
  .seg button {
    padding: 12px 20px;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--text);
    transition: background 0.2s, color 0.2s;
  }
  .seg button + button { border-left: 1px solid var(--border); }
  .seg button:hover { background: rgba(255, 255, 255, 0.04); }
  .seg button.on { background: var(--tint); color: var(--soft); }

  .pager button { padding: 0; width: 42px; display: grid; place-items: center; }
  .pager button:disabled { opacity: 0.35; cursor: default; background: none; }
  .pager svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .num {
    min-width: 52px;
    display: grid;
    place-items: center;
    color: var(--text-dim);
    font-size: 0.85rem;
    border-left: 1px solid var(--border);
    border-right: 1px solid var(--border);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
    gap: 26px 18px;
  }

  .status { opacity: 0.7; margin: 16px 0; }
  .retry {
    padding: 8px 20px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
  }

  .sk {
    border-radius: 10px;
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.04) 25%,
      rgba(255, 255, 255, 0.09) 50%,
      rgba(255, 255, 255, 0.04) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.4s linear infinite;
  }
  .sk.cover { aspect-ratio: 2 / 3; }
  .sk.line { height: 12px; margin-top: 10px; }
  .sk.short { width: 60%; }
  @keyframes shimmer { to { background-position: -200% 0; } }
</style>
