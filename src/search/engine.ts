import MiniSearch from 'minisearch';
import type { FlatEntry, ManualPage } from '../data/types';
import { blockText, normalize, pageFacts, tokenize } from './text';

export interface SearchDoc {
  id: string; // pageId
  title: string;
  category: string; // fil d'Ariane lisible
  summary: string;
  keywords: string;
  body: string;
  facts: string; // couples et codes, séparés par \n
  status: ManualPage['status'];
}

export interface SearchHit {
  pageId: string;
  title: string;
  category: string;
  status: ManualPage['status'];
  score: number;
  /** Extrait pertinent : couple de serrage, code ou résumé */
  excerpt: string;
}

export function toDoc(entry: FlatEntry, page: ManualPage): SearchDoc {
  return {
    id: entry.pageId,
    title: page.title,
    category: entry.trail.map((t) => t.title).join(' › '),
    summary: page.summary,
    keywords: (page.keywords ?? []).join(' '),
    body: page.blocks.map(blockText).join(' '),
    facts: pageFacts(page).join('\n'),
    status: page.status,
  };
}

export class SearchEngine {
  private ms: MiniSearch<SearchDoc>;
  private docs = new Map<string, SearchDoc>();

  constructor(docs: SearchDoc[]) {
    this.ms = new MiniSearch<SearchDoc>({
      fields: ['title', 'category', 'summary', 'keywords', 'body', 'facts'],
      storeFields: [],
      tokenize: (text) => tokenize(text),
      processTerm: (term) => (term.length ? term : null),
      searchOptions: {
        boost: { title: 4, keywords: 3, facts: 2.5, category: 1.5, summary: 1.5 },
        prefix: (term) => term.length >= 2,
        fuzzy: (term) => (term.length >= 5 && !/^\d/.test(term) ? 0.2 : false),
        combineWith: 'AND',
      },
    });
    this.ms.addAll(docs);
    for (const d of docs) this.docs.set(d.id, d);
  }

  /** Statut de chaque page indexée (pour les pastilles du sommaire). */
  statuses(): Record<string, ManualPage['status']> {
    return Object.fromEntries([...this.docs.values()].map((d) => [d.id, d.status]));
  }

  search(query: string, limit = 20): SearchHit[] {
    const q = query.trim();
    if (!q) return [];
    let results = this.ms.search(q);
    if (!results.length) results = this.ms.search(q, { combineWith: 'OR' });
    return results.slice(0, limit).map((r) => {
      const d = this.docs.get(r.id as string)!;
      return {
        pageId: d.id,
        title: d.title,
        category: d.category,
        status: d.status,
        score: r.score,
        excerpt: bestExcerpt(d, q),
      };
    });
  }
}

/** Choisit la ligne de « faits » qui contient le plus de termes de la requête, sinon le résumé. */
export function bestExcerpt(d: SearchDoc, query: string): string {
  const terms = tokenize(query);
  if (!terms.length) return d.summary;
  let best = '';
  let bestScore = 0;
  for (const line of d.facts.split('\n')) {
    if (!line) continue;
    const n = normalize(line);
    const s = terms.filter((t) => n.includes(t)).length;
    if (s > bestScore) {
      best = line;
      bestScore = s;
    }
  }
  return bestScore > 0 ? best : d.summary;
}
