/**
 * Tire un élément au hasard, différent du précédent quand c'est possible.
 * `rand` renvoie un nombre dans [0, 1) (Math.random par défaut, injectable pour les tests).
 */
export function pickIndex(length: number, previous: number | null, rand: () => number = Math.random): number {
  if (length <= 0) return -1;
  if (length === 1) return 0;
  if (previous === null || previous < 0 || previous >= length) return Math.floor(rand() * length);
  // Tirage parmi les length - 1 autres éléments.
  const i = Math.floor(rand() * (length - 1));
  return i >= previous ? i + 1 : i;
}
