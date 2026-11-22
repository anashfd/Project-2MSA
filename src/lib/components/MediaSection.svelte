<script lang="ts">
  import { onMount } from 'svelte';
  import MediaCard from '#lib/components/MediaCard.svelte';
  import { pillsFor, dotFor, countLabel, ago } from '#lib/core/display.ts';
  import type { Media } from '#lib/core/types.ts';

  let { title, hint, load }: {
    title: string;
    hint?: string;
    load: () => Promise<Media[]>;
  } = $props();

  let items = $state<Media[]>([]);
  let loading = $state(true);
  let error = $state('');
  let row = $state<HTMLDivElement>();

  async function fetchItems() {
    loading = true;
    error = '';
    try {
      items = await load();
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to load';
    } finally {
      loading = false;
    }
  }

  function scrollRow(dir: 1 | -1) {
    row?.scrollBy({ left: dir * row.clientWidth * 0.85, behavior: 'smooth' });
  }

  onMount(() => {
    fetchItems();
  });
</script>

<section>
  <div class="head">
    <div class="titles">
      <h2>{title}</h2>
      {#if hint}<span>{hint}</span>{/if}
    </div>
    <div class="arrows">
      <button aria-label="Scroll left" onclick={() => scrollRow(-1)}>
        <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <button aria-label="Scroll right" onclick={() => scrollRow(1)}>
        <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
      </button>
    </div>
  </div>
  {#if loading}
    <div class="row">
      {#each Array(8) as _, i (i)}
        <div class="slot">
          <div class="sk cover"></div>
          <div class="sk line"></div>
          <div class="sk line short"></div>
        </div>
      {/each}
    </div>
  {:else if error}
    <p class="status">Couldn't load: {error}</p>
    <button class="retry" onclick={fetchItems}>Try again</button>
  {:else if items.length === 0}
    <p class="status">Nothing to show.</p>
  {:else}
    <div class="row" bind:this={row}>
      {#each items as m (m.id)}
        <div class="slot">
          <MediaCard
            title={m.title}
            cover={m.coverUrl ?? ''}
            subtitle={m.airedAt ? ago(m.airedAt) : countLabel(m)}
            badge={m.latestEpisode ? `EP ${m.latestEpisode}` : undefined}
            pills={pillsFor(m)}
            dot={dotFor(m)}
          />
        </div>
      {/each}
    </div>
  {/if}
</section>

<style>
  section { margin-bottom: 40px; }
  .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
  .titles { display: flex; align-items: baseline; gap: 12px; }
  h2 { font-size: 1.25rem; font-weight: 700; letter-spacing: -0.02em; }
  .titles span { color: var(--accent); font-size: 0.8rem; font-weight: 600; }

  .arrows { display: flex; gap: 8px; }
  .arrows button {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid var(--border);
    display: grid;
    place-items: center;
    color: var(--text-dim);
    transition: color 0.2s, border-color 0.2s;
  }
  .arrows button:hover { color: var(--text); border-color: var(--line); }
  .arrows svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .row {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    padding-bottom: 12px;
    scrollbar-width: none;
  }
  .row::-webkit-scrollbar { display: none; }
  .slot { flex: 0 0 150px; width: 150px; min-width: 0; scroll-snap-align: start; }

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
