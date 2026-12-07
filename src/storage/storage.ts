/**
 * Persistance locale (favoris, historique, thème). Toutes les lectures/écritures sont protégées :
 * en navigation privée ou si le stockage est bloqué, l'application fonctionne sans mémoriser.
 */

export interface PageRef {
  vehicleId: string;
  pageId: string;
  title: string;
  category: string;
  at: number;
}

export interface KV {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const KEYS = { favorites: 'awm.favorites.v1', history: 'awm.history.v1', theme: 'awm.theme.v1' } as const;
export const HISTORY_LIMIT = 30;

function safeStore(): KV | null {
  try {
    const s = globalThis.localStorage;
    if (!s) return null;
    const probe = '__awm_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

function readList(kv: KV | null, key: string): PageRef[] {
  if (!kv) return [];
  try {
    const raw = kv.getItem(key);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v)
      ? v.filter((x) => x && typeof x.vehicleId === 'string' && typeof x.pageId === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeList(kv: KV | null, key: string, list: PageRef[]): void {
  if (!kv) return;
  try {
    kv.setItem(key, JSON.stringify(list));
  } catch {
    /* quota dépassé ou stockage bloqué : on ignore */
  }
}

export function createStore(kv: KV | null = safeStore()) {
  const same = (a: PageRef, b: Pick<PageRef, 'vehicleId' | 'pageId'>) =>
    a.vehicleId === b.vehicleId && a.pageId === b.pageId;

  return {
    persistent: kv !== null,
    favorites: () => readList(kv, KEYS.favorites),
    isFavorite: (ref: Pick<PageRef, 'vehicleId' | 'pageId'>) => readList(kv, KEYS.favorites).some((f) => same(f, ref)),
    toggleFavorite(ref: Omit<PageRef, 'at'>): boolean {
      const list = readList(kv, KEYS.favorites);
      const exists = list.some((f) => same(f, ref));
      const next = exists ? list.filter((f) => !same(f, ref)) : [{ ...ref, at: Date.now() }, ...list];
      writeList(kv, KEYS.favorites, next);
      return !exists;
    },
    removeFavorite(ref: Pick<PageRef, 'vehicleId' | 'pageId'>) {
      writeList(kv, KEYS.favorites, readList(kv, KEYS.favorites).filter((f) => !same(f, ref)));
    },
    history: () => readList(kv, KEYS.history),
    pushHistory(ref: Omit<PageRef, 'at'>) {
      const list = readList(kv, KEYS.history).filter((h) => !same(h, ref));
      writeList(kv, KEYS.history, [{ ...ref, at: Date.now() }, ...list].slice(0, HISTORY_LIMIT));
    },
    clearHistory() {
      writeList(kv, KEYS.history, []);
    },
    theme(): 'light' | 'dark' | null {
      if (!kv) return null;
      try {
        const t = kv.getItem(KEYS.theme);
        return t === 'light' || t === 'dark' ? t : null;
      } catch {
        return null;
      }
    },
    setTheme(t: 'light' | 'dark') {
      if (!kv) return;
      try {
        kv.setItem(KEYS.theme, t);
      } catch {
        /* ignoré */
      }
    },
  };
}

export type Store = ReturnType<typeof createStore>;
