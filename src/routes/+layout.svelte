<script lang="ts">
  import '../app.css';
  import '@fontsource-variable/plus-jakarta-sans/wght.css';
  import { page } from '$app/state';
  import SeasonalBackground from '#lib/components/SeasonalBackground.svelte';

  let { children } = $props();
</script>

<SeasonalBackground calm={page.url.pathname !== '/'} />

<div class="app">
  {@render children()}
</div>

<style>
  .app { position: relative; z-index: 1; }
</style>
