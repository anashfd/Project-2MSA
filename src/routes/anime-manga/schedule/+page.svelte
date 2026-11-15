<script lang="ts">
  import { untrack } from 'svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import FilterPills from '$lib/components/FilterPills.svelte';
  import { repository } from '$lib/core/repository';
  import type { Media } from '$lib/core/types';

  const days = Array.from({ length: 7 }, (_, i) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() + i);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return {
      label:
        i === 0
          ? 'Today'
          : start.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }),
      from: Math.floor(start.getTime() / 1000) - 1,
      to: Math.floor(end.getTime() / 1000)
    };
  });
  const labels = days.map((d) => d.label);

  let active = $state(labels[0]);
  let items = $state<Media[]>([]);
  let loading = $state(true);
  let error = $state('');
  let now = $state(Date.now());
  let requestId = 0;

  async function loadDay(label: string) {
    const day = days.find((d) => d.label === label) ?? days[0];
    const mine = ++requestId;
    loading = true;
    error = '';
    items = [];
    try {
      const list = (await repository.schedule?.({ from: day.from, to: day.to })) ?? [];
      if (mine !== requestId) return;
      now = Date.now();
      items = list;
    } catch (e) {
      if (mine !== requestId) return;
      error = e instanceof Error ? e.message : 'Failed to load';
    } finally {
      if (mine === requestId) loading = false;
    }
  }

  $effect(() => {
    const label = active;
    untrack(() => loadDay(label));
  });

  function time(unix: number) {
    return new Date(unix * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
</script>

<PageHeader eyebrow="Anime & Manga" title="Airing schedule" />
<FilterPills options={labels} bind:value={active} />

{#if loading}
  <p class="status">Loading…</p>
{:else if error}
  <p class="status">Couldn't load: {error}</p>
{:else if items.length === 0}
  <p class="status">Nothing scheduled.</p>
{:else}
  <div class="list">
    {#each items as m (m.id + ':' + m.latestEpisode)}
      <div class="row" class:past={(m.airedAt ?? 0) * 1000 < now}>
        <span class="time">{time(m.airedAt ?? 0)}</span>
        <span class="name">{m.title}</span>
        <span class="ep">EP {m.latestEpisode}</span>
      </div>
    {/each}
  </div>
  <p class="note">Times are in your local time zone.</p>
{/if}

<style>
  .status { opacity: 0.7; margin: 16px 0; }
  .list {
    max-width: 760px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    overflow: hidden;
  }
  .row {
    display: grid;
    grid-template-columns: 64px 1fr auto;
    align-items: center;
    gap: 16px;
    padding: 12px 18px;
    border-bottom: 1px solid var(--border);
  }
  .row:last-child { border-bottom: 0; }
  .row.past { opacity: 0.5; }
  .time { color: var(--text-dim); font-size: 0.85rem; font-variant-numeric: tabular-nums; }
  .name { font-weight: 600; font-size: 0.92rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ep {
    padding: 3px 10px;
    border-radius: 8px;
    background: var(--tint);
    color: var(--soft);
    font-size: 0.75rem;
    font-weight: 700;
  }
  .note { margin-top: 12px; font-size: 0.8rem; color: var(--text-dim); }
</style>