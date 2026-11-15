import { cacheKey, readCache, writeCache } from './cache';

const ENDPOINT = 'https://graphql.anilist.co';

export interface CacheOptions {
  ttl: number;      // ms a saved copy counts as fresh (no network call at all)
  maxStale: number; // ms a saved copy may still be shown while it refreshes in the background
}

const inflight = new Map<string, Promise<unknown>>();

async function fetchNetwork<T>(
  query: string,
  variables: Record<string, unknown>,
  retries = 2
): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
  });

  // AniList allows about 90 requests/min; it says how long to wait
  if (res.status === 429 && retries > 0) {
    const wait = Number(res.headers.get('Retry-After') ?? 5) * 1000;
    await new Promise((r) => setTimeout(r, wait));
    return fetchNetwork<T>(query, variables, retries - 1);
  }

  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(json.errors?.[0]?.message ?? `AniList error ${res.status}`);
  }
  return json.data as T;
}

export async function anilistQuery<T>(
  query: string,
  variables: Record<string, unknown> = {},
  cache?: CacheOptions
): Promise<T> {
  if (!cache) return fetchNetwork<T>(query, variables);

  const key = cacheKey(query, variables);
  const hit = readCache(key);
  const age = hit ? Date.now() - hit.at : Infinity;

  // 1. fresh copy: no network at all
  if (hit && age < cache.ttl) return hit.data as T;

  // one shared request if the same query is already on its way
  const refresh = (): Promise<T> => {
    const running = inflight.get(key) as Promise<T> | undefined;
    if (running) return running;
    const p = fetchNetwork<T>(query, variables)
      .then((data) => {
        writeCache(key, data);
        return data;
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, p);
    return p;
  };

  // 2. slightly old copy: show it now, update it in the background
  if (hit && age < cache.maxStale) {
    refresh().catch(() => {});
    return hit.data as T;
  }

  // 3. nothing usable: go to the network (an old copy still beats an error)
  try {
    return await refresh();
  } catch (e) {
    if (hit) return hit.data as T;
    throw e;
  }
}