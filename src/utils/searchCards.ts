import type { CardData } from '@/types';

export const MIN_SEARCH_LENGTH = 3;

/** Filters cards by description, case-insensitively. Short queries return the full list. */
export function searchCards(cards: CardData[], search: string): CardData[] {
  const query = search.trim().toLowerCase();
  if (query.length < MIN_SEARCH_LENGTH) return cards;
  return cards.filter((card) => card.desc.toLowerCase().includes(query));
}
