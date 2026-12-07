import type { CategoryNode, FlatEntry } from './types';

/** Aplatit l'arborescence en liste de pages dans l'ordre de lecture (pour préc./suiv. et la recherche). */
export function flattenTree(nodes: CategoryNode[], trail: { id: string; title: string }[] = []): FlatEntry[] {
  const out: FlatEntry[] = [];
  for (const node of nodes) {
    if (node.page) out.push({ pageId: node.page, title: node.title, trail });
    if (node.children?.length) {
      out.push(...flattenTree(node.children, [...trail, { id: node.id, title: node.title }]));
    }
  }
  return out;
}

/** Page précédente et suivante dans l'ordre de lecture. */
export function neighbours(flat: FlatEntry[], pageId: string): { prev?: FlatEntry; next?: FlatEntry } {
  const i = flat.findIndex((e) => e.pageId === pageId);
  if (i < 0) return {};
  return { prev: flat[i - 1], next: flat[i + 1] };
}

/** Identifiants des nœuds ancêtres d'une page (pour déplier la barre latérale). */
export function ancestorsOf(nodes: CategoryNode[], pageId: string): string[] {
  const path: string[] = [];
  const walk = (list: CategoryNode[], acc: string[]): boolean => {
    for (const n of list) {
      if (n.page === pageId) {
        path.push(...acc);
        return true;
      }
      if (n.children && walk(n.children, [...acc, n.id])) return true;
    }
    return false;
  };
  walk(nodes, []);
  return path;
}

/** Liste des identifiants de pages référencés par l'arborescence. */
export function pageIds(nodes: CategoryNode[]): string[] {
  return flattenTree(nodes).map((e) => e.pageId);
}
