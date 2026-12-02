<script lang="ts">
  import { onMount } from 'svelte';
  import { pillsFull, dotFor } from '#lib/core/display.ts';
  import type { Media } from '#lib/core/types.ts';

  let { title, load }: { title: string; load: () => Promise<Media[]> } = $props();

  let items = $state<Media[]>([]);
  let loading = $state(true);
  let error = $state('');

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

  onMount(fetchItems);
</script>

<section class="panel">
  <h2>{title}</h2>

  {#if loading}
    {#each Array(6) as _, i (i)}
      <div class="sk"></div>
    {/each}
  {:else if error}
    <p class="status">Couldn't load: {error}</p>
    <button class="retry" onclick={fetchItems}>Try again</button>
  {:else if items.length === 0}
    <p class="status">Nothing to show.</p>
  {:else}
    <ul>
      {#each items as m (m.id)}
        {@const d = dotFor(m)}
        <li style="--cover: url({m.coverUrl ?? ''})">
          <div class="thumb">
            {#if m.coverUrl}
              <img src={m.coverUrl} alt="" loading="lazy" />
            {:else}
              <span>{m.title.charAt(0)}</span>
            {/if}
          </div>
          <div class="info">
            <h3 title={m.title}>{#if d}<i class="dot {d}"></i>{/if}{m.title}</h3>
            <div class="pills">
              {#each pillsFull(m) as p}<span>{p}</span>{/each}
            </div>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .panel {
    position: sticky;
    top: 88px;
    max-height: calc(100vh - 112px);
    overflow-y: auto;
    padding-right: 8px;
    /* nudge the whole list to the right; uses the app's normal scrollbar (app.css) */
    margin-left: 20px;
    margin-right: -20px;
  }

  h2 { font-size: 1.05rem; font-weight: 700; letter-spacing: -0.01em; margin-bottom: 14px; }

  ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px;}

  li {
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 8px;
    border: 1px solid var(--border);
    border-radius: 14px;
    background: var(--panel);
    overflow: hidden;
    cursor: pointer;
    transition: border-color 0.2s;
  }
  li:hover { border-color: var(--line); }

  /* faded artwork on the right, like the reference */
  li::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: var(--cover);
    background-size: cover;
    background-position: center right;
    filter: grayscale(1);
    opacity: 0.2;
    -webkit-mask-image: linear-gradient(90deg, transparent 35%, #000);
    mask-image: linear-gradient(90deg, transparent 35%, #000);
    pointer-events: none;
  }

  .thumb, .info { position: relative; }
  .thumb {
    width: 56px;
    flex-shrink: 0;
    aspect-ratio: 2 / 3;
    border-radius: 8px;
    overflow: hidden;
    background: var(--surface-2);
    display: grid;
    place-items: center;
    color: var(--accent);
    font-weight: 800;
  }
  .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .info { min-width: 0; }

  h3 {
    font-size: 0.9rem;
    font-weight: 600;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 7px;
    vertical-align: middle;
  }
  .dot.green { background: #5be34a; }
  .dot.blue { background: #4f8cff; }
  .dot.orange { background: #ff9a3c; }

  .pills { display: flex; gap: 4px; margin-top: 7px; flex-wrap: wrap; }
  .pills span {
    padding: 2px 7px;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.07);
    color: var(--text-dim);
    font-size: 0.68rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .status { opacity: 0.7; margin: 8px 0 12px; }
  .retry {
    padding: 8px 20px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--panel);
  }

  .sk {
    height: 86px;
    margin-bottom: 10px;
    border-radius: 14px;
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.04) 25%,
      rgba(255, 255, 255, 0.09) 50%,
      rgba(255, 255, 255, 0.04) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.4s linear infinite;
  }
  @keyframes shimmer { to { background-position: -200% 0; } }

  @media (max-width: 1180px) {
    .panel { position: static; max-height: none; overflow: visible; margin: 0; padding-right: 0; }
  }
</style>
