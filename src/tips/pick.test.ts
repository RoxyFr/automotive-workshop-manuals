import { describe, expect, it } from 'vitest';
import { pickIndex } from './pick';

describe('pickIndex', () => {
  it('liste vide ou à un élément', () => {
    expect(pickIndex(0, null)).toBe(-1);
    expect(pickIndex(1, 0)).toBe(0);
  });

  it('ne répète jamais le précédent', () => {
    for (const r of [0, 0.2, 0.5, 0.75, 0.999]) {
      for (let prev = 0; prev < 4; prev++) {
        const i = pickIndex(4, prev, () => r);
        expect(i).not.toBe(prev);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(i).toBeLessThan(4);
      }
    }
  });

  it('couvre tous les autres éléments', () => {
    const seen = new Set([0, 0.34, 0.67].map((r) => pickIndex(4, 1, () => r)));
    expect(seen).toEqual(new Set([0, 2, 3]));
  });

  it('premier tirage dans les bornes', () => {
    expect(pickIndex(5, null, () => 0.999)).toBe(4);
  });
});
