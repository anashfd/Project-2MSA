import type { Season } from './timeSeason.ts';

// Shared by the full background and the top-bar strip so both always show the same sky.
export const scene = $state({
  now: new Date(),
  seasonOverride: '' as '' | Season, // dev preview
  manualTime: false, // dev preview
  manualHour: 12 // dev preview
});
