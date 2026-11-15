type Entry = { at: number; data: unknown };

const PREFIX = '2msa-cache:v1:';
const MAX_ENTRIES = 60;
const mem = new Map<string, Entry>();

function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + text.length.toString(36);
}

export function cacheKey(query: string, variables: unknown): string {
  return PREFIX + hash(query + JSON.stringify(variables));
}

export function readCache(key: string): Entry | null {
  const hit = mem.get(key);
  if (hit) return hit;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw) as Entry;
    mem.set(key, entry);
    return entry;
  } catch {
    return null;
  }
}

function storedKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) keys.push(k);
  }
  return keys;
}

// keep the saved copies from growing forever: drop the oldest ones
function prune() {
  const keys = storedKeys();
  if (keys.length <= MAX_ENTRIES) return;
  const aged = keys.map((k) => {
    try {
      return { k, at: (JSON.parse(localStorage.getItem(k) ?? '{}') as Entry).at ?? 0 };
    } catch {
      return { k, at: 0 };
    }
  });
  aged.sort((a, b) => a.at - b.at);
  for (const { k } of aged.slice(0, keys.length - MAX_ENTRIES + 10)) {
    localStorage.removeItem(k);
    mem.delete(k);
  }
}

export function writeCache(key: string, data: unknown) {
  const entry: Entry = { at: Date.now(), data };
  mem.set(key, entry);
  try {
    localStorage.setItem(key, JSON.stringify(entry));
    prune();
  } catch {
    // storage full: drop the saved copies and keep working from memory
    try {
      for (const k of storedKeys()) localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  }
}

export function clearCache() {
  mem.clear();
  try {
    for (const k of storedKeys()) localStorage.removeItem(k);
  } catch {
    /* ignore */
  }
}