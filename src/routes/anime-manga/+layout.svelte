<script lang="ts">
  import SectionShell from '$lib/components/SectionShell.svelte';
  let { children } = $props();

  // CUSTOM ICONS: put files in static/icons/ and set img, e.g. img: '/icons/anime.svg'
  const groups = [
    {
      label: 'Browse',
      items: [
        { href: '/anime-manga/anime', label: 'Anime', icon: 'blank' as const, img: '' },
        { href: '/anime-manga/manga', label: 'Manga', icon: 'blank' as const, img: '' },
        { href: '/anime-manga/manhwa', label: 'Manhwa', icon: 'blank' as const, img: '' },
        { href: '/anime-manga/manhua', label: 'Manhua', icon: 'blank' as const, img: '' }
      ]
    },
    {
      label: 'Discover',
      items: [
        { href: '/anime-manga/search', label: 'Search', icon: 'search' as const },
        { href: '/anime-manga/schedule', label: 'Schedule', icon: 'schedule' as const }
      ]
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

<SectionShell title="Anime & Manga" base="/anime-manga" theme="blue" {groups}>
  {@render children()}
</SectionShell>