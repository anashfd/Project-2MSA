<script lang="ts">
  import PageHeader from '#lib/components/PageHeader.svelte';
  import { settings } from '#lib/core/settings.ts';
  import { clearCache } from '#lib/data/anilist/cache.ts';

  let cleared = $state(false);
  function clear() {
    clearCache();
    cleared = true;
  }
</script>

<PageHeader eyebrow="Anime & Manga" title="Settings" />

<div class="panel">
  <label class="field">
    <span class="label">
      <strong>Title language</strong>
      <small>Which title shows on cards.</small>
    </span>
    <select bind:value={$settings.titleLanguage}>
      <option value="romaji">Romaji</option>
      <option value="english">English</option>
      <option value="native">Native</option>
    </select>
  </label>

  <label class="field">
    <span class="label">
      <strong>Show adult content</strong>
      <small>Include titles AniList marks as 18+.</small>
    </span>
    <input type="checkbox" bind:checked={$settings.showAdult} />
  </label>

  <label class="field">
    <span class="label">
      <strong>Hide mature content</strong>
      <small>Also hide Ecchi titles, which AniList does not mark as 18+.</small>
    </span>
    <input type="checkbox" bind:checked={$settings.hideMature} />
  </label>
    <div class="field">
    <span class="label">
      <strong>Saved data</strong>
      <small>Titles are saved so pages open instantly. Clear it to force fresh data.</small>
    </span>
    <button onclick={clear}>{cleared ? 'Cleared' : 'Clear cache'}</button>
  </div>
</div>

<p class="note">Changes apply the next time a page loads titles.</p>

<style>
  .panel {
    max-width: 640px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
  }
  .field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: 18px 22px;
    border-bottom: 1px solid var(--border);
  }
  .field:last-child { border-bottom: 0; }
  .label { display: flex; flex-direction: column; gap: 4px; }
  .label small { color: var(--text-dim); font-size: 0.8rem; }
  select {
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--bg, var(--surface));
    color: var(--text);
    font: inherit;
  }
  option { background: var(--surface); }
  input[type='checkbox'] { width: 18px; height: 18px; accent-color: var(--accent); }
  .note { margin-top: 12px; font-size: 0.8rem; color: var(--text-dim); }
    button {
    padding: 9px 16px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }
  button:hover { border-color: var(--line); }
</style>
