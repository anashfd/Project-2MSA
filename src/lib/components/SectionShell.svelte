<script lang="ts">
  import { page } from '$app/state';
  import type { Snippet } from 'svelte';

  type Icon =
    | 'discover' | 'library' | 'anime' | 'manga' | 'manhwa' | 'manhua'
    | 'search' | 'settings' | 'profile' | 'schedule';
  type Item = { href: string; label: string; icon: Icon | 'blank'; img?: string };
  type Group = { label?: string; items: Item[] };

  let { title, base, theme, items, groups, children }: {
    title: string;
    base: string;
    theme: 'blue' | 'orange';
    items?: Item[];
    groups?: Group[];
    children: Snippet;
  } = $props();

  let sections = $derived(groups ?? [{ items: items ?? [] }]);

  const isActive = (href: string) =>
    href === base ? page.url.pathname === base : page.url.pathname.startsWith(href);
</script>

<div
  class="shell"
  style="--accent: var(--{theme}); --soft: var(--{theme}-soft); --tint: var(--{theme}-tint); --line: var(--{theme}-line);"
>
  <aside>
    <a href="/" class="switch">
      <span class="swap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
             stroke-linecap="round" stroke-linejoin="round">
          <path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
        </svg>
      </span>
      <span class="meta">
        <small>Section</small>
        <strong>{title}</strong>
      </span>
    </a>

    <nav>
      {#each sections as group}
        <div class="group">
          {#if group.label}<span class="group-label">{group.label}</span>{/if}
          {#each group.items as item}
            <a href={item.href} class:active={isActive(item.href)}>
              {#if item.icon === 'blank'}
                <!-- CUSTOM ICON GOES HERE: this empty 18×18 box replaces the icon.
                     Set img in the layout file, or put your own inline <svg> here. -->
                <span class="icon-slot">
                  {#if item.img}<img src={item.img} alt="" />{/if}
                </span>
              {:else}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                     stroke-linecap="round" stroke-linejoin="round">
                  {#if item.icon === 'discover'}
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                  {:else if item.icon === 'library'}
                    <path d="m16 6 4 14M12 6v14M8 8v12M4 4v16" />
                  {:else if item.icon === 'anime'}
                    <rect x="2" y="7" width="20" height="15" rx="2" />
                    <polyline points="17 2 12 7 7 2" />
                  {:else if item.icon === 'manga'}
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  {:else if item.icon === 'manhwa'}
                    <rect x="6" y="2" width="12" height="20" rx="2" />
                    <path d="M12 8v7m-3-3 3 3 3-3" />
                  {:else if item.icon === 'manhua'}
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M3 12h18M12 3v18" />
                  {:else if item.icon === 'search'}
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  {:else if item.icon === 'settings'}
                    <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
                  {:else if item.icon === 'schedule'}
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  {:else if item.icon === 'profile'}
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  {/if}
                </svg>
              {/if}
              {item.label}
            </a>
          {/each}
        </div>
      {/each}
    </nav>
  </aside>

  <main>{@render children()}</main>
</div>

<style>
  .shell {
    display: flex;
    min-height: 100vh;
    background: radial-gradient(900px 420px at 90% -5%, var(--tint), transparent 65%);
  }

  aside {
    width: 240px;
    flex-shrink: 0;
    background: var(--surface);
    border-right: 1px solid var(--border);
    padding: 20px 14px;
    position: sticky;
    top: 0;
    height: 100vh;
    display: flex;
    flex-direction: column;
    gap: 24px;
    overflow-y: auto;
  }

  .switch {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 14px;
    border: 1px solid var(--line);
    background: var(--tint);
    color: var(--text);
    text-decoration: none;
    transition: transform 0.2s;
  }
  .switch:hover { transform: translateY(-2px); }
  .swap { width: 20px; height: 20px; color: var(--accent); display: grid; }
  .swap svg { width: 20px; height: 20px; }
  .meta { display: flex; flex-direction: column; line-height: 1.25; }
  .meta small {
    color: var(--text-dim);
    font-size: 0.66rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }
  .meta strong { font-size: 0.92rem; }

  nav { display: flex; flex-direction: column; gap: 20px; }
  .group { display: flex; flex-direction: column; gap: 4px; }
  .group-label {
    padding: 0 14px 6px;
    font-size: 0.66rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--text-dim);
  }

  nav a {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px 14px;
    border-radius: 12px;
    color: var(--text-dim);
    text-decoration: none;
    font-size: 0.92rem;
    transition: background 0.2s, color 0.2s;
  }
  nav a svg { width: 18px; height: 18px; flex-shrink: 0; }
  nav a:hover { color: var(--text); background: rgba(255, 255, 255, 0.04); }
  nav a.active { color: var(--soft); background: var(--tint); }
  nav a.active svg { color: var(--accent); }
  nav a.active::before {
    content: '';
    position: absolute;
    left: -14px;
    width: 3px;
    height: 20px;
    border-radius: 0 3px 3px 0;
    background: var(--accent);
  }

  .icon-slot { width: 18px; height: 18px; flex-shrink: 0; }
  .icon-slot img { width: 18px; height: 18px; display: block; }

  main { flex: 1; padding: 40px 48px; min-width: 0; }
</style>