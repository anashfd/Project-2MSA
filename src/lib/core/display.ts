import type { Media, MediaKind, MediaOrigin } from './types';

export const MEDIA_TYPES: Record<string, { title: string; kind: MediaKind; origin?: MediaOrigin }> = {
  anime: { title: 'Anime', kind: 'anime' },
  manga: { title: 'Manga', kind: 'manga', origin: 'jp' },
  manhwa: { title: 'Manhwa', kind: 'manga', origin: 'kr' },
  manhua: { title: 'Manhua', kind: 'manga', origin: 'cn' }
};

const FORMAT_LABELS: Record<string, string> = {
  tv: 'TV',
  tv_short: 'Short',
  movie: 'Movie',
  special: 'Special',
  ova: 'OVA',
  ona: 'ONA',
  music: 'Music',
  manga: 'Manga',
  one_shot: 'One-shot'
};

export function pillsFor(m: Media): string[] {
  const out: string[] = [];
  const format = FORMAT_LABELS[m.format];
  if (format) out.push(format);
  if (m.year) out.push(String(m.year));
  if (m.score) out.push(`★ ${m.score}`);
  return out;
}

// Wider rows (trending list): also shows how many episodes / chapters
export function pillsFull(m: Media): string[] {
  const out = pillsFor(m).filter((p) => !p.startsWith('★'));
  if (m.episodeCount) out.push(`${m.episodeCount} ${m.kind === 'anime' ? 'ep' : 'ch'}`);
  if (m.score) out.push(`★ ${m.score}`);
  return out;
}

export function dotFor(m: Media): 'green' | 'blue' | 'orange' | undefined {
  if (m.status === 'releasing') return 'green';
  if (m.status === 'finished') return 'blue';
  if (m.status === 'upcoming') return 'orange';
  return undefined;
}

export function countLabel(m: Media): string {
  if (m.episodeCount) return `${m.episodeCount} ${m.kind === 'anime' ? 'episodes' : 'chapters'}`;
  return m.kind === 'anime' ? 'Episodes unknown' : 'Chapters unknown';
}

export function ago(unix: number): string {
  const mins = Math.max(1, Math.round((Date.now() / 1000 - unix) / 60));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}