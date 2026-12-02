<script lang="ts">
  import { untrack } from 'svelte';
  import { repository } from '#lib/core/repository.ts';
  import type { Media } from '#lib/core/types.ts';

  let { open = $bindable(false) }: { open?: boolean } = $props();

  function buildDays() {
    return Array.from({ length: 7 }, (_, i) => {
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
  }

  let dialog = $state<HTMLDialogElement>();
  let days = $state(buildDays());
  let active = $state(0);
  let items = $state<Media[]>([]);
  let loading = $state(false);
  let error = $state('');
  let now = $state(Date.now());
  let requestId = 0;

  // open / close the native dialog when `open` changes
  $effect(() => {
    if (!dialog) return;
    if (open && !dialog.open) {
      untrack(() => {
        days = buildDays();
      });
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });

  // load the chosen day while the popup is open
  $effect(() => {
    if (!open) return;
    const i = active;
    untrack(() => loadDay(i));
  });

  async function loadDay(i: number) {
    const all = buildDays();
    const day = all[i] ?? all[0];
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

  function time(unix: number) {
    return new Date(unix * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
  bind:this={dialog}
  onclose={() => (open = false)}
  onclick={(e) => {
    if (e.target === dialog) open = false;
  }}
>
  <div class="box">
    <div class="top">
      <div>
        <h2>Airing schedule</h2>
        <p>Times are in your local time zone</p>
      </div>
      <button class="x" aria-label="Close" onclick={() => (open = false)}>
        <svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
    </div>

    <div class="days" role="tablist">
      {#each days as d, i (i)}
        <button role="tab" aria-selected={active === i} class:on={active === i} onclick={() => (active = i)}>
          {d.label}
        </button>
      {/each}
    </div>

    <div class="body">
      {#if loading}
        <p class="status">Loading…</p>
      {:else if error}
        <p class="status">Couldn't load: {error}</p>
      {:else if items.length === 0}
        <p class="status">Nothing scheduled.</p>
      {:else}
        {#each items as m (m.id + ':' + m.latestEpisode)}
          <div class="row" class:past={(m.airedAt ?? 0) * 1000 < now}>
            <span class="time">{time(m.airedAt ?? 0)}</span>
            <span class="thumb">
              {#if m.coverUrl}<img src={m.coverUrl} alt="" loading="lazy" />{/if}
            </span>
            <span class="name" title={m.title}>{m.title}</span>
            <span class="ep">EP {m.latestEpisode}</span>
          </div>
        {/each}
      {/if}
    </div>
  </div>
</dialog>

<style>
  dialog {
    width: min(760px, 92vw);
    max-height: 90vh;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 20px;
    background: var(--surface);
    color: var(--text);
    overflow: hidden;
    margin: auto;
  }
  dialog[open] { animation: pop 0.2s ease; }
  dialog::backdrop { background: rgba(5, 10, 22, 0.65); }

  .box { display: flex; flex-direction: column; max-height: 86vh; }

  .top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 22px 24px 14px;
  }
  h2 { font-size: 1.25rem; font-weight: 800; letter-spacing: -0.02em; }
  .top p { color: var(--text-dim); font-size: 0.8rem; margin-top: 4px; }

  .x {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid var(--border);
    display: grid;
    place-items: center;
    color: var(--text-dim);
    flex-shrink: 0;
    transition: color 0.2s, border-color 0.2s;
  }
  .x:hover { color: var(--text); border-color: var(--line); }
  .x svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }

  .days { display: flex; gap: 8px; padding: 0 24px 16px; overflow-x: auto; scrollbar-width: none; }
  .days::-webkit-scrollbar { display: none; }
  .days button {
    padding: 7px 14px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: var(--text-dim);
    font-size: 0.82rem;
    white-space: nowrap;
    transition: color 0.2s, border-color 0.2s, background 0.2s;
  }
  .days button:hover { color: var(--text); border-color: rgba(255, 255, 255, 0.22); }
  .days button.on { background: var(--tint); border-color: var(--line); color: var(--soft); }

  .body { overflow-y: auto; border-top: 1px solid var(--border); max-height: 56vh; }
  .status { opacity: 0.7; padding: 24px; }

  .row {
    display: grid;
    grid-template-columns: 52px 34px 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 10px 24px;
    border-bottom: 1px solid var(--border);
  }
  .row:last-child { border-bottom: 0; }
  .row.past { opacity: 0.5; }
  .time { color: var(--text-dim); font-size: 0.82rem; font-variant-numeric: tabular-nums; }
  .thumb {
    width: 34px;
    aspect-ratio: 2 / 3;
    border-radius: 6px;
    overflow: hidden;
    background: var(--surface-2);
  }
  .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .name { font-weight: 600; font-size: 0.9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ep {
    padding: 3px 10px;
    border-radius: 8px;
    background: var(--tint);
    color: var(--soft);
    font-size: 0.75rem;
    font-weight: 700;
  }

  @keyframes pop {
    from { opacity: 0; transform: translateY(10px) scale(0.98); }
    to { opacity: 1; transform: none; }
  }
  @media (prefers-reduced-motion: reduce) { dialog[open] { animation: none; } }
</style>
