<script lang="ts">
  import SectionShell from '#lib/components/SectionShell.svelte';
  let { children } = $props();

  // CUSTOM ICONS: put files in static/icons/ and set img, e.g. img: '/icons/anime.svg'
  const topLinks = [
    { href: '/anime-manga/anime', label: 'Anime', img: '' },
    { href: '/anime-manga/manga', label: 'Manga', img: '' },
    { href: '/anime-manga/manhwa', label: 'Manhwa', img: '' },
    { href: '/anime-manga/manhua', label: 'Manhua', img: '' }
  ];

  const groups = [
    {
      items: [{ href: '/anime-manga/search', label: 'Discover', icon: 'discover' as const }]
    },
    {
      label: 'You',
      items: [
        { href: '/anime-manga/library', label: 'My Library', icon: 'library' as const },
        { href: '/anime-manga/settings', label: 'Settings', icon: 'settings' as const }
      ]
    }
  ];
</script>

<SectionShell title="Anime & Manga" base="/anime-manga" theme="blue" {topLinks} {groups}>
  {@render children()}
</SectionShell>