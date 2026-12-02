<script lang="ts">
  import type { Snippet } from 'svelte';

  let { eyebrow, title, count, actions }: {
    eyebrow?: string;
    title: string;
    count?: number;
    actions?: Snippet;
  } = $props();
</script>

<header>
  <div class="text">
    {#if eyebrow}<span class="eyebrow">{eyebrow}</span>{/if}
    <h1>{title}</h1>
    {#if count !== undefined}<p>{count} {count === 1 ? 'title' : 'titles'}</p>{/if}
  </div>
  {#if actions}<div class="actions">{@render actions()}</div>{/if}
</header>

<style>
  header {
    margin-bottom: 28px;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }
  .eyebrow {
    display: inline-block;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 12px;
  }
  h1 { font-size: 2.3rem; font-weight: 800; letter-spacing: -0.04em; }
  p { color: var(--text-dim); margin-top: 6px; font-size: 0.92rem; }
  .actions { flex-shrink: 0; }
</style>
