import { describe, expect, it } from 'vitest';
import { SearchEngine, toDoc } from './engine';
import { normalize, tokenize } from './text';
import type { ManualPage } from '../data/types';

const page = (id: string, title: string, blocks: ManualPage['blocks'], keywords: string[] = []): ManualPage => ({
  id, title, summary: `Résumé ${title}`, status: 'partial', blocks, keywords, updated: '2026-12-07',
});

const pages = [
  page('gen-torque', 'Couples de serrage', [
    { type: 'torque', items: [{ fastener: 'Écrous de roue', nm: '108', confidence: 'platform' }] },
  ]),
  page('diag-codes', 'Codes défaut', [
    { type: 'codes', items: [{ code: '14', system: 'Vanne de régulation de ralenti (IACV)' }] },
  ]),
  page('eng-head', 'Culasse', [{ type: 'text', text: 'Jeu aux soupapes à froid : admission 0,20 mm.' }], ['soupape']),
];

const engine = new SearchEngine(
  pages.map((p) => toDoc({ pageId: p.id, title: p.title, trail: [{ id: 'x', title: 'Catégorie' }] }, p)),
);

describe('normalisation', () => {
  it('retire les accents et harmonise les unités', () => {
    expect(normalize('Écrous 108 N·m')).toBe('ecrous 108 nm');
    expect(tokenize('108Nm')).toEqual(['108nm', '108', 'nm']);
    expect(tokenize('0,20 mm')).toEqual(['0.20', 'mm']);
  });
});

describe('recherche', () => {
  it('trouve un couple de serrage sans accent', () => {
    const hits = engine.search('ecrou roue');
    expect(hits[0].pageId).toBe('gen-torque');
    expect(hits[0].excerpt).toContain('108 N·m');
  });

  it('trouve une valeur avec unité écrite autrement', () => {
    expect(engine.search('108 nm')[0].pageId).toBe('gen-torque');
  });

  it('trouve un code défaut par son numéro', () => {
    const hits = engine.search('code 14');
    expect(hits[0].pageId).toBe('diag-codes');
    expect(hits[0].excerpt).toContain('IACV');
  });

  it('tolère une faute de frappe et les préfixes', () => {
    expect(engine.search('culase')[0]?.pageId).toBe('eng-head');
    expect(engine.search('soup')[0]?.pageId).toBe('eng-head');
  });

  it('renvoie une liste vide pour une requête vide', () => {
    expect(engine.search('   ')).toEqual([]);
  });

  it('indique la catégorie', () => {
    expect(engine.search('culasse')[0].category).toBe('Catégorie');
  });
});
