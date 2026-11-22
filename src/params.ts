import { defineParams } from '@sveltejs/kit/params';

const matchMediatype = (param: string) => ['anime', 'manga', 'manhwa', 'manhua'].includes(param);

export const params = defineParams({
	mediatype: (param) => (matchMediatype(param) ? param : undefined)
});
