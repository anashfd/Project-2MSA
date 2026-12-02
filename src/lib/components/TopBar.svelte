<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';

  type Link = { href: string; label: string; img?: string; exact?: boolean };

  let { title, links = [], searchHref, searchPlaceholder = 'Search' }: {
    title: string;
    links?: Link[];
    searchHref?: string;
    searchPlaceholder?: string;
  } = $props();

  let q = $state('');

  const isActive = (l: Link) =>
    l.exact
      ? page.url.pathname === l.href
      : page.url.pathname === l.href || page.url.pathname.startsWith(l.href + '/');

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (!searchHref) return;
    const text = q.trim();
    goto(text ? `${searchHref}?q=${encodeURIComponent(text)}` : searchHref);
  }
</script>

<header class="bar">
  <div class="left">
    <a class="brand" href="/" aria-label="Home">
      <span class="n">2</span><span class="m">M</span><span class="s">S</span><span class="a">A</span>
    </a>
    <a class="section" href="/" title="Switch section">
      <svg viewBox="0 0 24 24"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" /></svg>
      {title}
    </a>
  </div>

  <nav>
    {#each links as l (l.href)}
      <a href={l.href} class:active={isActive(l)}>
        <!-- CUSTOM ICON GOES HERE: set img on the link in the layout file, or put your own <svg> here -->
        {#if l.img}<img src={l.img} alt="" />{/if}
        {l.label}
      </a>
    {/each}
  </nav>

  {#if searchHref}
    <form class="search" onsubmit={submit}>
      <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
      <input bind:value={q} placeholder={searchPlaceholder} aria-label="Search" />
    </form>
  {/if}
</header>

<style>
  .bar {
    position: sticky;
    top: 0;
    z-index: 20;
    height: 64px;
    display: flex;
    align-items: center;
    gap: 28px;
    padding: 0 32px;
    background: rgba(10, 16, 32, 0.88);
    border-bottom: 1px solid var(--border);
  }

  .left { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }

  .brand {
    display: inline-flex;
    font-size: 1rem;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-decoration: none;
  }
  .n { color: var(--text-dim); }
  .m {
    letter-spacing: 0;
    margin-right: 0.14em;
    background: linear-gradient(90deg, var(--blue) 20%, var(--orange) 80%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .s { color: var(--orange); }
  .a { color: var(--blue); }

  .section {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 12px;
    border-radius: 10px;
    border: 1px solid var(--line);
    background: var(--tint);
    color: var(--soft);
    font-size: 0.78rem;
    font-weight: 700;
    text-decoration: none;
    white-space: nowrap;
    transition: transform 0.2s;
  }
  .section:hover { transform: translateY(-1px); }
  .section svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: var(--accent);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  nav { display: flex; gap: 4px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; }
  nav::-webkit-scrollbar { display: none; }
  nav a {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 22px 14px;
    color: var(--text-dim);
    font-size: 0.92rem;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    transition: color 0.2s;
  }
  nav a:hover, nav a.active { color: var(--text); }
  nav a.active::after {
    content: '';
    position: absolute;
    left: 14px;
    right: 14px;
    bottom: 0;
    height: 3px;
    border-radius: 3px 3px 0 0;
    background: var(--accent);
  }
  nav img { width: 18px; height: 18px; display: block; }

  .search { position: relative; width: 260px; flex-shrink: 0; transition: width 0.2s; }
  .search:focus-within { width: 340px; }
  .search svg {
    position: absolute;
    left: 14px;
    top: 50%;
    width: 16px;
    height: 16px;
    transform: translateY(-50%);
    fill: none;
    stroke: var(--text-dim);
    stroke-width: 2;
    stroke-linecap: round;
    pointer-events: none;
  }
  input {
    width: 100%;
    height: 40px;
    padding: 0 14px 0 40px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: rgba(255, 255, 255, 0.05);
    color: var(--text);
    font: inherit;
    font-size: 0.88rem;
    outline: none;
    transition: border-color 0.2s;
  }
  input:focus { border-color: var(--line); }
  input::placeholder { color: var(--text-dim); }
</style>
