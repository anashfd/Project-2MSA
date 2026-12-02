<script lang="ts">
  import { untrack } from 'svelte';
  import MediaCard from '#lib/components/MediaCard.svelte';
  import FilterPills from '#lib/components/FilterPills.svelte';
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
  let knownLast = $state(1); // highest page we know exists (grows as you page forward)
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
      knownLast = hasNext ? Math.max(knownLast, n + 1) : n;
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

  const labels = TABS.map((t) => t.label);
  const tabLabel = $derived(TABS.find((t) => t.id === tab)?.label ?? labels[0]);

  function selectTab(label: string) {
    const next = TABS.find((t) => t.label === label);
    if (!next) return;
    tab = next.id;
    pageNo = 1;
    knownLast = 1;
  }

  // 1 … 4 [5] 6 … 9 style list (the API doesn't tell us the total, so it grows as you go)
  const pageItems = $derived.by(() => {
    const last = Math.max(knownLast, pageNo);
    const nums = new Set<number>([1, last]);
    for (let i = pageNo - 1; i <= pageNo + 1; i++) if (i >= 1 && i <= last) nums.add(i);
    const sorted = [...nums].sort((a, b) => a - b);
    const out: (number | 'gap')[] = [];
    sorted.forEach((n, i) => {
      const prev = sorted[i - 1];
      if (prev !== undefined && n - prev === 2) out.push(prev + 1);
      else if (prev !== undefined && n - prev > 2) out.push('gap');
      out.push(n);
    });
    return out;
  });

  function go(n: number) {
    if (n === pageNo || n < 1) return;
    pageNo = n;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
</script>

<section>
  <FilterPills options={labels} value={tabLabel} onchange={selectTab} />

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

  {#if !error}
    <nav class="pager" aria-label="Pagination">
      <button class="pg arrow" aria-label="Previous page" disabled={pageNo === 1 || loading} onclick={() => go(pageNo - 1)}>
        <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      {#each pageItems as p, i (p === 'gap' ? `gap${i}` : p)}
        {#if p === 'gap'}
          <span class="gap" aria-hidden="true">…</span>
        {:else}
          <button
            class="pg"
            class:on={p === pageNo}
            aria-label={`Page ${p}`}
            aria-current={p === pageNo ? 'page' : undefined}
            onclick={() => !loading && go(p)}
          >
            {p}
          </button>
        {/if}
      {/each}
      <button class="pg arrow" aria-label="Next page" disabled={!hasNext || loading} onclick={() => go(pageNo + 1)}>
        <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
      </button>
    </nav>
  {/if}
</section>

<style>
  section { min-width: 0; }

  .pager {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 36px;
  }
  .pg {
    min-width: 38px;
    height: 38px;
    padding: 0 12px;
    display: grid;
    place-items: center;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--panel);
    color: var(--text-dim);
    font-size: 0.85rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    transition: color 0.2s, border-color 0.2s, background 0.2s;
  }
  .pg:hover:not(:disabled):not(.on) { color: var(--text); border-color: var(--line); }
  .pg.on { background: var(--tint); border-color: var(--line); color: var(--soft); cursor: default; }
  .pg:disabled { opacity: 0.35; cursor: not-allowed; }
  .pg.arrow { padding: 0; width: 38px; }
  .pg svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .gap { min-width: 24px; text-align: center; color: var(--text-dim); user-select: none; }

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
    background: var(--panel);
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
