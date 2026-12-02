import { get } from 'svelte/store';
import type { MediaRepository } from '../core/repository';
import type {
  Media,
  MediaKind,
  MediaFormat,
  MediaOrigin,
  MediaStatus,
  SortMode,
  Episode,
} from '../core/types';
import { settings } from '../core/settings';
import { anilistQuery } from './anilist/client';
import {
  SEARCH_MEDIA,
  MEDIA_BY_ID,
  LATEST_EPISODES,
  AIRING_WINDOW,
  SPOTLIGHT_MEDIA,
} from './anilist/queries';

interface AniMedia {
  id: number;
  type: 'ANIME' | 'MANGA';
  format: string | null;
  status: string | null;
  title: { romaji: string | null; english: string | null; native: string | null };
  coverImage: { large: string | null; extraLarge?: string | null } | null;
  description?: string | null;
  bannerImage?: string | null;
  episodes: number | null;
  chapters: number | null;
  averageScore: number | null;
  genres: string[] | null;
  countryOfOrigin: string | null;
  isAdult?: boolean;
  seasonYear: number | null;
  startDate?: { year: number | null } | null;
}

interface Slot {
  episode: number;
  airingAt: number;
  media: AniMedia | null;
}

const FORMATS: Record<string, MediaFormat> = {
  TV: 'tv',
  TV_SHORT: 'tv_short',
  MOVIE: 'movie',
  SPECIAL: 'special',
  OVA: 'ova',
  ONA: 'ona',
  MUSIC: 'music',
  MANGA: 'manga',
  ONE_SHOT: 'one_shot',
};

const ORIGINS: Record<string, MediaOrigin> = {
  JP: 'jp',
  KR: 'kr',
  CN: 'cn',
  TW: 'tw',
};

const STATUSES: Record<string, MediaStatus> = {
  RELEASING: 'releasing',
  FINISHED: 'finished',
  NOT_YET_RELEASED: 'upcoming',
};

const SORTS: Record<SortMode, string> = {
  popular: 'POPULARITY_DESC',
  trending: 'TRENDING_DESC',
  newest: 'START_DATE_DESC',
  score: 'SCORE_DESC',
  match: 'SEARCH_MATCH',
};

// Genres AniList does not flag as 18+ but that count as mature content
const MATURE_GENRES = ['Ecchi', 'Hentai'];
const isMature = (genres: string[] | null | undefined) =>
  !!genres?.some((g) => MATURE_GENRES.includes(g));

// How long saved answers stay fresh / may still be shown while refreshing
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const BROWSE_CACHE = { ttl: 10 * MIN, maxStale: 6 * HOUR };
const SEARCH_CACHE = { ttl: 5 * MIN, maxStale: 5 * MIN };
const LATEST_CACHE = { ttl: 2 * MIN, maxStale: 30 * MIN };
const SCHEDULE_CACHE = { ttl: 10 * MIN, maxStale: HOUR };
const DETAIL_CACHE = { ttl: HOUR, maxStale: 24 * HOUR };

function pickTitle(t: AniMedia['title']): string {
  const lang = get(settings).titleLanguage;
  return (
    (lang === 'english' ? t.english : lang === 'native' ? t.native : t.romaji) ??
    t.romaji ??
    t.english ??
    t.native ??
    'Untitled'
  );
}

function toMedia(m: AniMedia): Media {
  const kind: MediaKind = m.type === 'ANIME' ? 'anime' : 'manga';
  return {
    id: `anilist:${m.id}`,
    kind,
    format: FORMATS[m.format ?? ''] ?? 'other',
    origin: ORIGINS[m.countryOfOrigin ?? ''] ?? 'other',
    title: pickTitle(m.title),
    description: (m.description ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''),
    coverUrl: m.coverImage?.extraLarge ?? m.coverImage?.large ?? null,
    bannerUrl: m.bannerImage ?? null,
    year: m.seasonYear ?? m.startDate?.year ?? null,
    episodeCount: kind === 'anime' ? m.episodes : m.chapters,
    genres: m.genres ?? [],
    status: STATUSES[m.status ?? ''] ?? 'other',
    score: m.averageScore ?? undefined,
  };
}

// In-memory copy of titles seen so far, so detail pages don't refetch
const cache = new Map<string, Media>();

function slotsToMedia(slots: Slot[], dedupe: boolean): Media[] {
  const showAdult = get(settings).showAdult;
  const hideMature = get(settings).hideMature;
  const seen = new Set<number>();
  const out: Media[] = [];
  for (const s of slots) {
    if (!s.media) continue;
    if (s.media.isAdult && !showAdult) continue;
    if (hideMature && isMature(s.media.genres)) continue;
    if (dedupe) {
      if (seen.has(s.media.id)) continue;
      seen.add(s.media.id);
    }
    const base = toMedia(s.media);
    cache.set(base.id, base);
    out.push({ ...base, latestEpisode: s.episode, airedAt: s.airingAt });
  }
  return out;
}

export const anilistRepository: MediaRepository = {
  async browse(kinds, query, opts) {
    const types = kinds
      .filter((k) => k === 'anime' || k === 'manga')
      .map((k) => k.toUpperCase());
    if (types.length === 0) return [];

    const search = query?.trim() || undefined;
    const isAdult = get(settings).showAdult ? undefined : false;
    const country =
      opts?.origin && opts.origin !== 'other' ? opts.origin.toUpperCase() : undefined;
    const sort =
      opts?.sort && !(opts.sort === 'match' && !search)
        ? SORTS[opts.sort]
        : search
          ? 'SEARCH_MATCH'
          : 'POPULARITY_DESC';

    const results = await Promise.all(
      types.map((type) =>
        anilistQuery<{ Page: { media: AniMedia[] } }>(
          SEARCH_MEDIA,
          {
            search,
            type,
            page: opts?.page ?? 1,
            perPage: opts?.perPage ?? 30,
            sort: [sort],
            isAdult,
            country,
            status: opts?.releasing
              ? 'RELEASING'
              : opts?.upcoming
                ? 'NOT_YET_RELEASED'
                : opts?.finished
                  ? 'FINISHED'
                  : undefined,
            statusNot: opts?.released ? 'NOT_YET_RELEASED' : undefined,
            startAfter: opts?.released ? 19000000 : undefined,
            formatNot: type === 'MANGA' ? 'NOVEL' : undefined,
            season: type === 'ANIME' ? opts?.season?.toUpperCase() : undefined,
            seasonYear: type === 'ANIME' ? opts?.seasonYear : undefined,
            genre: opts?.genre || undefined,
            genreNotIn: get(settings).hideMature ? MATURE_GENRES : undefined,
            startLike: opts?.year ? `${opts.year}%` : undefined,
          },
          search ? SEARCH_CACHE : BROWSE_CACHE
        )
      )
    );

    const items = results.flatMap((r) => r.Page.media.map(toMedia));
    items.forEach((m) => cache.set(m.id, m));
    return items;
  },

  async spotlight(kind, origin) {
    if (kind !== 'anime' && kind !== 'manga') return [];
    const type = kind.toUpperCase();
    const data = await anilistQuery<{ Page: { media: AniMedia[] } }>(
      SPOTLIGHT_MEDIA,
      {
        type,
        perPage: 20,
        isAdult: get(settings).showAdult ? undefined : false,
        country: origin && origin !== 'other' ? origin.toUpperCase() : undefined,
        genreNotIn: get(settings).hideMature ? MATURE_GENRES : undefined,
        formatNot: type === 'MANGA' ? 'NOVEL' : undefined,
      },
      BROWSE_CACHE
    );
    const all = data.Page.media.map(toMedia);
    all.forEach((m) => cache.set(m.id, m));

    // prefer titles with real banner art; if there are too few, pad with cover-only ones
    const withBanner = all.filter((m) => m.bannerUrl);
    return withBanner.length >= 5
      ? withBanner.slice(0, 8)
      : [...withBanner, ...all.filter((m) => !m.bannerUrl)].slice(0, 6);
  },

  async latestEpisodes(opts) {
    // rounded to 5 minutes so identical requests can share a saved copy
    const now = Math.floor(Date.now() / 300000) * 300;
    const days = opts?.days ?? 7;
    const data = await anilistQuery<{ Page: { airingSchedules: Slot[] } }>(
      LATEST_EPISODES,
      {
        page: opts?.page ?? 1,
        perPage: opts?.perPage ?? 30,
        from: now - days * 86400,
        to: now,
      },
      LATEST_CACHE
    );
    return slotsToMedia(data.Page.airingSchedules, true);
  },

  async schedule(opts) {
    const all: Slot[] = [];
    for (let page = 1; page <= 3; page++) {
      const data = await anilistQuery<{ Page: { airingSchedules: Slot[] } }>(
        AIRING_WINDOW,
        {
          page,
          perPage: 50,
          from: opts.from,
          to: opts.to,
        },
        SCHEDULE_CACHE
      );
      all.push(...data.Page.airingSchedules);
      if (data.Page.airingSchedules.length < 50) break;
    }
    return slotsToMedia(all, false);
  },

  async getById(id) {
    // list results have no description, so only reuse a copy that has one
    const cached = cache.get(id);
    if (cached?.description) return cached;

    const numeric = Number(id.replace('anilist:', ''));
    if (!Number.isInteger(numeric)) return null;

    try {
      const data = await anilistQuery<{ Media: AniMedia | null }>(
        MEDIA_BY_ID,
        { id: numeric },
        DETAIL_CACHE
      );
      if (!data.Media) return null;
      const media = toMedia(data.Media);
      cache.set(media.id, media);
      return media;
    } catch {
      return null;
    }
  },

  async getEpisodes(mediaId): Promise<Episode[]> {
    const media = await this.getById(mediaId);
    if (!media || !media.episodeCount) return [];
    return Array.from({ length: media.episodeCount }, (_, i) => ({
      number: i + 1,
      title: `${media.kind === 'manga' ? 'Chapter' : 'Episode'} ${i + 1}`,
    }));
  },
};