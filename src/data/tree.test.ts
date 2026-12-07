import { describe, expect, it } from 'vitest';
import { ancestorsOf, flattenTree, neighbours } from './tree';
import type { CategoryNode } from './types';

const tree: CategoryNode[] = [
  { id: 'a', title: 'A', children: [
    { id: 'a1', title: 'A1', page: 'p1' },
    { id: 'a2', title: 'A2', children: [{ id: 'a2x', title: 'A2X', page: 'p2' }] },
  ] },
  { id: 'b', title: 'B', children: [{ id: 'b1', title: 'B1', page: 'p3' }] },
];

describe('tree', () => {
  it('aplatit dans l’ordre de lecture avec le fil d’Ariane', () => {
    const flat = flattenTree(tree);
    expect(flat.map((e) => e.pageId)).toEqual(['p1', 'p2', 'p3']);
    expect(flat[1].trail.map((t) => t.title)).toEqual(['A', 'A2']);
  });

  it('donne précédent/suivant et rien en bordure', () => {
    const flat = flattenTree(tree);
    expect(neighbours(flat, 'p2').prev?.pageId).toBe('p1');
    expect(neighbours(flat, 'p2').next?.pageId).toBe('p3');
    expect(neighbours(flat, 'p1').prev).toBeUndefined();
    expect(neighbours(flat, 'inconnue')).toEqual({});
  });

  it('trouve les ancêtres d’une page', () => {
    expect(ancestorsOf(tree, 'p2')).toEqual(['a', 'a2']);
    expect(ancestorsOf(tree, 'nope')).toEqual([]);
  });
});
