import { writable } from 'svelte/store';

export type TitleLanguage = 'romaji' | 'english' | 'native';

export interface Settings {
  titleLanguage: TitleLanguage;
  showAdult: boolean;
  hideMature: boolean;
}

const KEY = '2msa-settings';
const defaults: Settings = { titleLanguage: 'romaji', showAdult: false, hideMature: true };

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

export const settings = writable<Settings>(load());

settings.subscribe((value) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // storage unavailable, ignore
  }
});