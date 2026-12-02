export type MediaKind = 'anime' | 'manga' | 'movie' | 'series';
// later: add 'novel'

export type MediaFormat =
  // Anime and manga (AniList)
  | 'tv'
  | 'tv_short'
  | 'movie'
  | 'special'
  | 'ova'
  | 'ona'
  | 'music'
  | 'manga'
  | 'one_shot'
  // Movies and series (TMDB)
  | 'feature'
  | 'scripted'
  | 'miniseries'
  | 'documentary'
  | 'reality'
  | 'talk_show'
  | 'news'
  | 'video'
  | 'other';

export type MediaOrigin = 'jp' | 'kr' | 'cn' | 'tw' | 'other';
export type MediaStatus = 'releasing' | 'finished' | 'upcoming' | 'other';
export type Season = 'winter' | 'spring' | 'summer' | 'fall';
export type SortMode = 'popular' | 'trending' | 'newest' | 'score' | 'match';

export interface Media {
  id: string;                  // e.g. "anilist:1535" or "tmdb:603"
  kind: MediaKind;
  format: MediaFormat;
  origin: MediaOrigin;
  title: string;
  description: string;
  coverUrl: string | null;
  bannerUrl?: string | null;   // wide artwork, when the source has it (AniList bannerImage)
  year: number | null;
  episodeCount: number | null; // chapters for manga
  genres: string[];
  status?: MediaStatus;
  score?: number;         // 0-100
  latestEpisode?: number; // anime: episode number (latest aired, or scheduled)
  airedAt?: number;       // anime: unix seconds of that episode
}

export interface Episode {
  number: number;
  title: string;
}

export interface BrowseOptions {
  page?: number;
  perPage?: number;
  origin?: MediaOrigin;
  sort?: SortMode;
  releasing?: boolean; // only titles currently releasing
  finished?: boolean;  // only finished titles
  upcoming?: boolean;  // only titles not released yet
  released?: boolean;  // hide titles that haven't come out yet
  season?: Season;     // anime only
  seasonYear?: number;
  genre?: string;
  year?: number;
}

export interface LatestOptions {
  page?: number;
  perPage?: number;
  days?: number;
}

export interface ScheduleOptions {
  from: number; // unix seconds, exclusive
  to: number;   // unix seconds, exclusive
}