<script lang="ts">
  import SectionShell from '#lib/components/SectionShell.svelte';
  let { children } = $props();

  const topLinks = [{ href: '/movies-series', label: 'Discover', exact: true }];
  const items = [
    { href: '/movies-series/library', label: 'My Library', icon: 'library' as const }
  ];
</script>

<SectionShell title="Movies & Series" base="/movies-series" theme="orange" {topLinks} {items}>
  {@render children()}
</SectionShell>
