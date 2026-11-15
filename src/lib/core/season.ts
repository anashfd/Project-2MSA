import type { Season } from './types';

// AniList seasons: winter = Dec–Feb, spring = Mar–May, summer = Jun–Aug, fall = Sep–Nov.
// December counts towards the winter of the next year.
export function currentSeason(date = new Date()): { season: Season; year: number } {
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  if (month === 12) return { season: 'winter', year: year + 1 };
  if (month <= 2) return { season: 'winter', year };
  if (month <= 5) return { season: 'spring', year };
  if (month <= 8) return { season: 'summer', year };
  return { season: 'fall', year };
}