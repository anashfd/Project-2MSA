<script lang="ts">
  let { title, cover, subtitle, badge, pills, dot }: {
    title: string;
    cover?: string;
    subtitle?: string;
    badge?: string;
    pills?: string[];
    dot?: 'green' | 'blue' | 'orange';
  } = $props();
</script>

<article class="card">
  <div class="poster">
    {#if cover}
      <img src={cover} alt={title} loading="lazy" />
    {:else}
      <div class="placeholder">{title.charAt(0)}</div>
    {/if}
    {#if badge}<span class="badge">{badge}</span>{/if}
  </div>
  <h3 title={title}>{#if dot}<i class="dot {dot}"></i>{/if}{title}</h3>
  {#if pills?.length}
    <div class="pills">
      {#each pills as p}<span>{p}</span>{/each}
    </div>
  {/if}
  {#if subtitle}<p>{subtitle}</p>{/if}
</article>

<style>
  .card { min-width: 0; }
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
  .pills { display: flex; gap: 4px; margin-top: 6px; overflow: hidden; }
  .pills span {
    flex-shrink: 0;
    padding: 2px 7px;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.06);
    color: var(--text-dim);
    font-size: 0.68rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .card { cursor: pointer; animation: rise 0.45s ease both; }

  .poster {
    border-radius: var(--radius);
    overflow: hidden;
    border: 1px solid var(--border);
    background: linear-gradient(160deg, var(--tint), transparent 60%), var(--surface);
    transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
    position: relative;
  }
  .card:hover .poster {
    transform: translateY(-6px);
    border-color: var(--line);
    box-shadow: 0 22px 40px -24px rgba(0, 0, 0, 0.9);
  }

  img, .placeholder { width: 100%; aspect-ratio: 2 / 3; display: block; }
  img { object-fit: cover; }
  .placeholder {
    display: grid;
    place-items: center;
    font-size: 3rem;
    font-weight: 800;
    color: var(--accent);
    opacity: 0.6;
  }

  h3 {
  margin-top: 12px;
  font-size: 0.92rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

  p { font-size: 0.78rem; color: var(--text-dim); margin-top: 3px; }

  .badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--accent);
  color: var(--bg);
  font-size: 0.7rem;
  font-weight: 700;
  }

  @keyframes rise {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: none; }
  }
  @media (prefers-reduced-motion: reduce) { .card { animation: none; } }
</style>