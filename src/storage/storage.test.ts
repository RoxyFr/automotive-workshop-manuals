import { describe, expect, it } from 'vitest';
import { createStore, HISTORY_LIMIT, type KV } from './storage';

function memoryKV(): KV & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const ref = (pageId: string) => ({ vehicleId: 'v', pageId, title: pageId, category: 'c' });

describe('favoris', () => {
  it('ajoute puis retire', () => {
    const s = createStore(memoryKV());
    expect(s.toggleFavorite(ref('a'))).toBe(true);
    expect(s.isFavorite(ref('a'))).toBe(true);
    expect(s.toggleFavorite(ref('a'))).toBe(false);
    expect(s.favorites()).toEqual([]);
  });
});

describe('historique', () => {
  it('dédoublonne, place en tête et limite la taille', () => {
    const s = createStore(memoryKV());
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) s.pushHistory(ref(`p${i}`));
    s.pushHistory(ref('p3'));
    const h = s.history();
    expect(h.length).toBe(HISTORY_LIMIT);
    expect(h[0].pageId).toBe('p3');
    expect(h.filter((x) => x.pageId === 'p3').length).toBe(1);
  });
});

describe('robustesse', () => {
  it('fonctionne sans stockage', () => {
    const s = createStore(null);
    expect(s.persistent).toBe(false);
    s.pushHistory(ref('a'));
    expect(s.history()).toEqual([]);
    expect(s.toggleFavorite(ref('a'))).toBe(true);
  });

  it('ignore les données corrompues', () => {
    const kv = memoryKV();
    kv.data.set('awm.favorites.v1', '{pas du json');
    kv.data.set('awm.history.v1', JSON.stringify([{ foo: 1 }, ref('ok')]));
    const s = createStore(kv);
    expect(s.favorites()).toEqual([]);
    expect(s.history().map((h) => h.pageId)).toEqual(['ok']);
  });

  it('survit à un stockage qui lève des exceptions', () => {
    const kv: KV = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('quota'); } };
    const s = createStore(kv);
    expect(() => s.pushHistory(ref('a'))).not.toThrow();
    expect(s.history()).toEqual([]);
    expect(s.theme()).toBeNull();
  });
});
