export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Phase = 'dawn' | 'day' | 'dusk' | 'night';

// Set to true if the user is in the southern hemisphere (flips the seasons)
export const SOUTHERN_HEMISPHERE = false;

export function getSeason(date = new Date(), southern = SOUTHERN_HEMISPHERE): Season {
  const m = date.getMonth(); // 0 = Jan
  let s: Season;
  if (m === 11 || m <= 1) s = 'winter';
  else if (m <= 4) s = 'spring';
  else if (m <= 7) s = 'summer';
  else s = 'autumn';

  if (!southern) return s;
  const flip = { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' } as const;
  return flip[s];
}

export function getPhase(hour: number): Phase {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}