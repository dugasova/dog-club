import type { CardData } from '@/types';

export const MIN_SEARCH_LENGTH = 3;

/** Filters cards by their translated description, case-insensitively. Short queries return the full list. */
export function searchCards(
  cards: CardData[],
  search: string,
  translate: (key: string) => string,
): CardData[] {
  const query = search.trim().toLowerCase();
  if (query.length < MIN_SEARCH_LENGTH) return cards;
  return cards.filter((card) => translate(card.desc).toLowerCase().includes(query));
}
