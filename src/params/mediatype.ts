import type { ParamMatcher } from '@sveltejs/kit';

export const match: ParamMatcher = (param) =>
  ['anime', 'manga', 'manhwa', 'manhua'].includes(param);