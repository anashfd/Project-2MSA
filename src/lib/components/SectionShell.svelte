<script lang="ts">
  import { page } from '$app/state';
  import { afterNavigate } from '$app/navigation';
  import { browser } from '$app/environment';
  import type { Snippet } from 'svelte';
  import TopBar from '#lib/components/TopBar.svelte';
  import SeasonalBackground from '#lib/components/SeasonalBackground.svelte';

  type Icon = 'discover' | 'library' | 'settings' | 'profile' | 'search';
  type Item = { href: string; label: string; icon: Icon };
  type Group = { label?: string; items: Item[] };
  type TopLink = { href: string; label: string; img?: string; exact?: boolean };

  let { title, base, theme, items, groups, topLinks, searchHref, searchPlaceholder, children }: {
    title: string;
    base: string;
    theme: 'blue' | 'orange';
    items?: Item[];
    groups?: Group[];
    topLinks?: TopLink[];
    searchHref?: string;
    searchPlaceholder?: string;
    children: Snippet;
  } = $props();

  let sections = $derived((groups ?? [{ items: items ?? [] }]).filter((g) => g.items.length > 0));

  const isActive = (href: string) =>
    href === base ? page.url.pathname === base : page.url.pathname.startsWith(href);

  // sidebar starts as a slim icon rail; the menu button in the top bar expands it
  let sidebarOpen = $state(false);
  const toggleSidebar = () => (sidebarOpen = !sidebarOpen);

  // previous page, like the browser back button
  let canGoBack = $state(browser ? history.length > 1 : false);
  afterNavigate(() => { canGoBack = history.length > 1; });
  const goBack = () => history.back();
</script>

<div
  class="shell"
  style="--accent: var(--{theme}); --soft: var(--{theme}-soft); --tint: var(--{theme}-tint); --line: var(--{theme}-line);"
>
  <!-- hides content scrolling behind the transparent bar, see SeasonalBackground `strip` -->
  <SeasonalBackground strip calm />
  <TopBar
    links={topLinks}
    {searchHref}
    {searchPlaceholder}
    {sidebarOpen}
    {canGoBack}
    ontoggle={toggleSidebar}
    onback={goBack}
  />

  <div class="body">
    <aside class:collapsed={!sidebarOpen}>
      <div class="inner">
        <nav>
          {#each sections as group}
            <div class="group">
              {#if group.label}<span class="group-label">{group.label}</span>{/if}
              {#each group.items as item}
                <a href={item.href} class:active={isActive(item.href)} title={item.label}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                       stroke-linecap="round" stroke-linejoin="round">
                    {#if item.icon === 'discover'}
                      <circle cx="12" cy="12" r="10" />
                      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                    {:else if item.icon === 'library'}
                      <path d="m16 6 4 14M12 6v14M8 8v12M4 4v16" />
                    {:else if item.icon === 'settings'}
                      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
                    {:else if item.icon === 'profile'}
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    {:else if item.icon === 'search'}
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    {/if}
                  </svg>
                  <span class="lbl">{item.label}</span>
                </a>
              {/each}
            </div>
          {/each}
        </nav>

        <!-- back to the Anime / Movies chooser -->
        <a class="switch" href="/" title="Main Menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
          </svg>
          <span class="lbl">Main Menu</span>
        </a>
      </div>
    </aside>

    <main>{@render children()}</main>
  </div>
</div>

<style>
  .shell { min-height: 100vh; background: none; }
  .body { display: flex; align-items: flex-start; }

  aside {
    width: 190px;
    flex-shrink: 0;
    border-right: 1px solid var(--border);
    position: sticky;
    top: 64px;
    height: calc(100vh - 64px);
    overflow: hidden;
    transition: width 0.22s ease, border-color 0.22s;
  }
  aside.collapsed { width: 62px; }

  /* fixed-width inner box so the content doesn't squash while the sidebar animates */
  .inner {
    width: 190px;
    height: 100%;
    padding: 20px 10px;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }
  .inner nav { flex: 1; }

  .switch {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 16px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--tint);
    color: var(--soft);
    text-decoration: none;
    font-size: 0.85rem;
    font-weight: 700;
    white-space: nowrap;
    transition: transform 0.2s;
  }
  .switch:hover { transform: translateY(-1px); }
  .switch svg { width: 17px; height: 17px; flex-shrink: 0; color: var(--text-dim); }

  nav { display: flex; flex-direction: column; gap: 20px; }
  .group { display: flex; flex-direction: column; gap: 4px; }
  .group-label {
    padding: 0 12px 6px;
    font-size: 0.66rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--text-dim);
  }

  nav a {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 12px;
    color: var(--text-dim);
    text-decoration: none;
    font-size: 0.88rem;
    font-weight: 600;
    transition: background 0.2s, color 0.2s;
  }
  nav a svg { width: 18px; height: 18px; flex-shrink: 0; }
  nav a:hover { color: var(--text); background: rgba(255, 255, 255, 0.04); }
  nav a.active { color: var(--soft); background: var(--tint); }
  nav a.active svg { color: var(--accent); }
  nav a.active::before {
    content: '';
    position: absolute;
    left: -10px;
    width: 3px;
    height: 20px;
    border-radius: 0 3px 3px 0;
    background: var(--accent);
  }

  /* icon rail: labels fade out, links shrink to icon-sized buttons */
  .lbl, .group-label { white-space: nowrap; transition: opacity 0.15s; }
  aside.collapsed .lbl,
  aside.collapsed .group-label { opacity: 0; }
  .inner nav a { width: 100%; transition: background 0.2s, color 0.2s, width 0.22s, padding 0.22s; }
  aside.collapsed .inner nav a { width: 40px; padding: 9px 11px; }
  .switch { width: 100%; justify-content: center; transition: transform 0.2s, width 0.22s, padding 0.22s; }
  aside.collapsed .switch { width: 40px; padding: 10px; justify-content: flex-start; }

  main { flex: 1; padding: 32px 48px 40px; min-width: 0; }
</style>
