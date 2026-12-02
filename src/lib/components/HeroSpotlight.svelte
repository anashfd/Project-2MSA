<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { heroChips } from '#lib/core/display.ts';
  import type { Media } from '#lib/core/types.ts';

  let { load, actions }: { load: () => Promise<Media[]>; actions?: Snippet } = $props();

  const SLIDE_MS = 8000;

  let slides = $state<Media[]>([]);
  let index = $state(0);
  let loading = $state(true);
  let error = $state('');
  let paused = $state(false);

  const current = $derived(slides[index]);

  async function fetchSlides() {
    loading = true;
    error = '';
    try {
      slides = await load();
      index = 0;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to load';
    } finally {
      loading = false;
    }
  }

  const go = (n: number) => (index = (n + slides.length) % slides.length);

  // auto-advance; any manual change restarts the timer; stops on hover and for reduced motion
  $effect(() => {
    void index;
    if (slides.length < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => go(index + 1), SLIDE_MS);
    return () => clearInterval(id);
  });

  // load the next picture early so the change doesn't flash
  $effect(() => {
    if (slides.length < 2) return;
    const next = slides[(index + 1) % slides.length];
    const src = next.bannerUrl ?? next.coverUrl;
    if (src) new Image().src = src;
  });

  onMount(fetchSlides);
</script>

<section
  class="hero"
  aria-roledescription="carousel"
  aria-label="Spotlight"
  onmouseenter={() => (paused = true)}
  onmouseleave={() => (paused = false)}
>
  {#if loading}
    <div class="sk"></div>
  {:else if error}
    <div class="msg">
      <p>Couldn't load the spotlight: {error}</p>
      <button class="ghost" onclick={fetchSlides}>Try again</button>
    </div>
  {:else if !current}
    <div class="msg"><p>Nothing to spotlight right now.</p></div>
  {:else}
    {#key current.id}
      <div class="slide">
        <div
          class="bg"
          class:cover-only={!current.bannerUrl}
          style:background-image={`url("${current.bannerUrl ?? current.coverUrl ?? ''}")`}
        ></div>
        <div class="shade"></div>

        {#if !current.bannerUrl && current.coverUrl}
          <img class="poster" src={current.coverUrl} alt="" />
        {/if}

        <div class="content">
          <div class="chips">
            {#each heroChips(current) as chip, i}
              <span class="chip" class:score={i === 0 && chip.startsWith('★')}>{chip}</span>
            {/each}
          </div>
          <h2 title={current.title}>{current.title}</h2>
          {#if current.description}<p class="desc">{current.description}</p>{/if}
          {#if current.genres.length}
            <p class="genres">{current.genres.slice(0, 3).join(' · ')}</p>
          {/if}
          <div class="buttons">
            <button type="button" class="primary">Details</button>
            <button type="button" class="ghost">+ Add to list</button>
          </div>
        </div>
      </div>
    {/key}

    {#if slides.length > 1}
      <div class="ctrl">
        <div class="dots" role="tablist" aria-label="Choose slide">
          {#each slides as s, i (s.id)}
            <button
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${s.title}`}
              class:on={i === index}
              onclick={() => go(i)}
            ></button>
          {/each}
        </div>
        <div class="arrows">
          <button aria-label="Previous slide" onclick={() => go(index - 1)}>
            <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button aria-label="Next slide" onclick={() => go(index + 1)}>
            <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      </div>
    {/if}
  {/if}

  {#if actions}<div class="top-actions">{@render actions()}</div>{/if}
</section>

<style>
  .hero {
    position: relative;
    min-height: 380px;
    margin-bottom: 36px;
    border: 1px solid var(--border);
    border-radius: 24px;
    overflow: hidden;
    background: var(--panel);
  }

  .slide { position: absolute; inset: 0; display: flex; align-items: center; animation: fade 0.5s ease both; }
  .bg {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
  }
  /* no banner art: use the cover as a soft backdrop and show the poster itself on the right */
  .bg.cover-only { filter: blur(28px) saturate(1.2); transform: scale(1.2); opacity: 0.7; }
  .shade {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, rgba(10, 16, 32, 0.94) 0%, rgba(10, 16, 32, 0.72) 42%, rgba(10, 16, 32, 0.1) 80%),
      linear-gradient(0deg, rgba(10, 16, 32, 0.85) 0%, transparent 42%);
  }
  .poster {
    position: absolute;
    right: 56px;
    top: 50%;
    height: 78%;
    aspect-ratio: 2 / 3;
    object-fit: cover;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    transform: translateY(-50%);
    box-shadow: 0 22px 44px -20px rgba(0, 0, 0, 0.9);
  }

  .content {
    position: relative;
    width: min(620px, 100%);
    padding: 40px 40px 84px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }

  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip {
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(10, 16, 32, 0.6);
    border: 1px solid var(--border);
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--text);
  }
  .chip.score { color: var(--soft); border-color: var(--line); background: var(--tint); }

  h2 {
    font-size: clamp(1.8rem, 3.4vw, 2.7rem);
    font-weight: 800;
    letter-spacing: -0.035em;
    line-height: 1.08;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .desc {
    color: var(--text-dim);
    font-size: 0.92rem;
    line-height: 1.55;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .genres { color: var(--soft); font-size: 0.8rem; font-weight: 600; }

  .buttons { display: flex; gap: 10px; margin-top: 6px; }
  .primary, .ghost {
    padding: 11px 24px;
    border-radius: 12px;
    font-size: 0.88rem;
    font-weight: 700;
    transition: transform 0.2s, border-color 0.2s, background 0.2s;
  }
  .primary { background: var(--accent); color: #fff; border: 1px solid var(--accent); }
  .ghost { background: var(--panel); border: 1px solid var(--border); color: var(--text); }
  .primary:hover, .ghost:hover { transform: translateY(-1px); }
  .ghost:hover { border-color: var(--line); }

  .ctrl {
    position: absolute;
    left: 40px;
    right: 28px;
    bottom: 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .dots { display: flex; align-items: center; gap: 8px; }
  .dots button {
    width: 8px;
    height: 8px;
    padding: 0;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.3);
    transition: width 0.25s, background 0.25s;
  }
  .dots button:hover { background: rgba(255, 255, 255, 0.55); }
  .dots button.on { width: 28px; background: var(--accent); }

  .arrows { display: flex; gap: 8px; }
  .arrows button {
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: rgba(10, 16, 32, 0.6);
    color: var(--text-dim);
    transition: color 0.2s, border-color 0.2s;
  }
  .arrows button:hover { color: var(--text); border-color: var(--line); }
  .arrows svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .top-actions { position: absolute; top: 20px; right: 20px; }

  .msg {
    min-height: 380px;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 12px;
    color: var(--text-dim);
  }

  .sk {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.04) 25%,
      rgba(255, 255, 255, 0.09) 50%,
      rgba(255, 255, 255, 0.04) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.4s linear infinite;
  }

  @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes shimmer { to { background-position: -200% 0; } }
  @media (prefers-reduced-motion: reduce) {
    .slide, .sk { animation: none; }
  }
  @media (max-width: 900px) {
    .poster { display: none; }
    .content { padding: 32px 24px 84px; }
    .ctrl { left: 24px; }
  }
</style>
