<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';

  type Link = { href: string; label: string; img?: string; exact?: boolean };

  let {
    links = [],
    searchHref,
    searchPlaceholder = 'Search',
    sidebarOpen = true,
    canGoBack = true,
    ontoggle,
    onback
  }: {
    links?: Link[];
    searchHref?: string;
    searchPlaceholder?: string;
    sidebarOpen?: boolean;
    canGoBack?: boolean;
    ontoggle?: () => void;
    onback?: () => void;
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
    <button class="icon" aria-label="Toggle sidebar" aria-expanded={sidebarOpen} title="Toggle sidebar" onclick={ontoggle}>
      <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
    </button>
    <button class="icon" aria-label="Previous page" title="Previous page" disabled={!canGoBack} onclick={onback}>
      <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" /></svg>
    </button>
    <a class="brand" href="/" aria-label="Home">
      <span class="n">2</span><span class="m">M</span><span class="s">S</span><span class="a">A</span>
    </a>
  </div>

  <nav class:spread={links.length > 1}>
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
    /* left padding 12px puts the menu button's icon over the sidebar icon rail */
    padding: 0 32px 0 12px;
    border-bottom: 1px solid var(--border);
  }

  .left { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

  .icon {
    display: inline-grid;
    place-items: center;
    width: 38px;
    height: 38px;
    padding: 0;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--text-dim);
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
  }
  .icon:hover:not(:disabled) { color: var(--text); background: rgba(255, 255, 255, 0.07); }
  .icon:disabled { opacity: 0.35; cursor: default; }
  .icon svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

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


  nav { display: flex; gap: 4px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; }
  nav::-webkit-scrollbar { display: none; }
  /* several links: spread them evenly over ~80% of the bar */
  nav.spread { flex: 0 1 80%; margin: 0 auto; }
  nav.spread a { flex: 1; justify-content: center; }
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
