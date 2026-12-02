<script lang="ts" generics="T extends string">
  type Option = { value: T; label: string };

  let {
    options,
    value = $bindable(),
    label,
    onchange
  }: {
    options: Option[];
    value: T;
    label?: string;
    onchange?: (value: T) => void;
  } = $props();

  let open = $state(false);
  let active = $state(0); // option highlighted with the mouse or keyboard
  let root: HTMLDivElement | undefined = $state();
  let button: HTMLButtonElement | undefined = $state();
  let list: HTMLUListElement | undefined = $state();

  const selected = $derived(options.find((o) => o.value === value) ?? options[0]);

  function show() {
    active = Math.max(0, options.findIndex((o) => o.value === value));
    open = true;
  }
  const close = () => (open = false);

  function pick(o: Option) {
    value = o.value;
    onchange?.(o.value);
    close();
    button?.focus();
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') { close(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return show();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      active = (active + step + options.length) % options.length;
    } else if (e.key === 'Home' || e.key === 'End') {
      if (!open) return;
      e.preventDefault();
      active = e.key === 'Home' ? 0 : options.length - 1;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open) pick(options[active]);
      else show();
    }
  }

  // click outside closes
  $effect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root && !root.contains(e.target as Node)) close();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  });

  // keep the highlighted option visible inside the list (scrolls the list only, never the page)
  $effect(() => {
    if (!open || !list) return;
    const el = list.children[active] as HTMLElement | undefined;
    if (!el) return;
    if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight;
  });
</script>

<div class="dd" bind:this={root}>
  <button
    type="button"
    class="btn"
    class:open
    bind:this={button}
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-label={label}
    onclick={() => (open ? close() : show())}
    {onkeydown}
  >
    <span class="val">{selected?.label}</span>
    <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
  </button>

  {#if open}
    <!-- always opens downward; long lists scroll inside -->
    <ul class="list" role="listbox" aria-label={label} bind:this={list}>
      {#each options as o, i (o.value)}
        <li
          role="option"
          tabindex="-1"
          aria-selected={o.value === value}
          class:sel={o.value === value}
          class:act={i === active}
          onpointerenter={() => (active = i)}
          onclick={() => pick(o)}
          onkeydown={() => {}}
        >
          {o.label}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .dd { position: relative; display: inline-block; min-width: 140px; }

  .btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--panel);
    color: var(--text);
    font: inherit;
    font-size: 0.9rem;
    text-align: left;
    text-transform: none;
    letter-spacing: 0;
    cursor: pointer;
    transition: border-color 0.2s;
  }
  .btn:hover, .btn.open { border-color: var(--line); }
  .btn:focus-visible { outline: none; border-color: var(--line); }
  .btn svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    fill: none;
    stroke: var(--text-dim);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform 0.2s;
  }
  .btn.open svg { transform: rotate(180deg); }

  .list {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    right: 0;
    z-index: 8; /* above the page content, below the sticky top bar */
    max-height: 280px;
    overflow-y: auto;
    margin: 0;
    padding: 4px;
    list-style: none;
    border-radius: 10px; /* same rounding as the closed button */
    border: 1px solid var(--line);
    background: var(--surface);
    box-shadow: 0 18px 36px -14px rgba(0, 0, 0, 0.7);
    animation: drop 0.12s ease-out;
  }
  li {
    padding: 8px 10px;
    border-radius: 7px;
    font-size: 0.88rem;
    color: var(--text-dim);
    text-transform: none;
    letter-spacing: 0;
    cursor: pointer;
    user-select: none;
  }
  li.act { background: rgba(255, 255, 255, 0.06); color: var(--text); }
  li.sel { color: var(--soft); background: var(--tint); }

  @keyframes drop { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .list { animation: none; } }
</style>
