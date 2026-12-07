import type { Block, CellInput, ManualPage } from '../data/types';

/**
 * Normalisation commune à l'index et aux requêtes :
 * minuscules, sans accents, unités harmonisées (N·m → nm, kgf·m → kgfm).
 */
export function normalize(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/kgf\s*[·.\-•]?\s*m\b/g, 'kgfm')
    .replace(/(?<![a-z])n\s*[·.\-•]?\s*m\b/g, 'nm')
    .replace(/lbf\s*[·.\-•]?\s*ft\b/g, 'lbfft')
    .replace(/[’']/g, ' ');
}

/** Découpe en termes : lettres/chiffres, en gardant les décimales (« 0.20 », « 9,1 »). */
export function tokenize(input: string): string[] {
  const n = normalize(input);
  const tokens = n.match(/[a-z0-9]+(?:[.,][0-9]+)?/g) ?? [];
  const out: string[] = [];
  for (const t of tokens) {
    out.push(t.replace(',', '.'));
    // « 108nm » → aussi « 108 » et « nm »
    const m = t.match(/^(\d+(?:[.,]\d+)?)([a-z]+)$/);
    if (m) out.push(m[1].replace(',', '.'), m[2]);
  }
  return out;
}

/** Retire la syntaxe de lien interne [texte](page:id) et le gras. */
export function stripMarkup(s: string): string {
  return s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '');
}

function cellText(c: CellInput): string {
  return typeof c === 'string' ? c : c.value;
}

/** Texte brut d'un bloc, pour l'indexation. */
export function blockText(b: Block): string {
  switch (b.type) {
    case 'text':
    case 'heading':
      return stripMarkup(b.text);
    case 'list':
      return b.items.map(stripMarkup).join(' ');
    case 'steps':
      return b.items.map((i) => stripMarkup(`${i.text} ${i.note ?? ''}`)).join(' ');
    case 'callout':
      return stripMarkup(`${b.title ?? ''} ${b.text}`);
    case 'table':
      return [b.caption ?? '', b.columns.join(' '), ...b.rows.map((r) => r.map(cellText).join(' '))].join(' ');
    case 'specs':
      return b.items.map((i) => `${i.label} ${i.value}`).join(' ');
    case 'torque':
      return b.items.map((i) => `${i.fastener} ${i.nm} N·m ${i.kgfm ?? ''} ${i.lbfft ?? ''}`).join(' ');
    case 'figure':
      return `${b.title} ${b.caption ?? ''} ${(b.legend ?? []).map((l) => l.label).join(' ')}`;
    case 'codes':
      return b.items.map((i) => `code ${i.code} ${i.system} ${i.note ?? ''}`).join(' ');
  }
}

/** Valeurs « spéciales » d'une page (couples, codes) pour les résultats enrichis. */
export function pageFacts(page: ManualPage): string[] {
  const facts: string[] = [];
  for (const b of page.blocks) {
    if (b.type === 'torque') for (const i of b.items) facts.push(`${i.fastener} : ${i.nm} N·m`);
    if (b.type === 'codes') for (const i of b.items) facts.push(`Code ${i.code} : ${i.system}`);
  }
  return facts;
}
