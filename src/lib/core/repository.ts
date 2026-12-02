import type {
  Media,
  MediaKind,
  MediaOrigin,
  Episode,
  BrowseOptions,
  LatestOptions,
  ScheduleOptions,
} from './types';
import { mockRepository } from '../data/mockRepository';
import { anilistRepository } from '../data/anilistRepository';

export interface MediaRepository {
  browse(kinds: MediaKind[], query?: string, opts?: BrowseOptions): Promise<Media[]>;
  getById(id: string): Promise<Media | null>;
  getEpisodes(mediaId: string): Promise<Episode[]>;
  latestEpisodes?(opts?: LatestOptions): Promise<Media[]>;
  schedule?(opts: ScheduleOptions): Promise<Media[]>;
  spotlight?(kind: MediaKind, origin?: MediaOrigin): Promise<Media[]>;
}

// Flip this while developing: 'mock' = fake data, 'live' = AniList for anime/manga
const DATA_SOURCE: 'mock' | 'live' = 'live';

const isAnilist = (id: string) => id.startsWith('anilist:');

// Anime and manga come from AniList; movies and series stay on mock until TMDB is added
const hybridRepository: MediaRepository = {
  async browse(kinds, query, opts) {
    const ani = kinds.filter((k) => k === 'anime' || k === 'manga');
    const rest = kinds.filter((k) => k === 'movie' || k === 'series');
    const [a, r] = await Promise.all([
      ani.length ? anilistRepository.browse(ani, query, opts) : Promise.resolve([]),
      rest.length ? mockRepository.browse(rest, query) : Promise.resolve([]),
    ]);
    return [...a, ...r];
  },
  getById: (id) => (isAnilist(id) ? anilistRepository : mockRepository).getById(id),
  getEpisodes: (id) => (isAnilist(id) ? anilistRepository : mockRepository).getEpisodes(id),
  latestEpisodes: (opts) => anilistRepository.latestEpisodes?.(opts) ?? Promise.resolve([]),
  schedule: (opts) => anilistRepository.schedule?.(opts) ?? Promise.resolve([]),
  spotlight: (kind, origin) => anilistRepository.spotlight?.(kind, origin) ?? Promise.resolve([]),
};

export const repository: MediaRepository =
  DATA_SOURCE === 'live' ? hybridRepository : mockRepository;