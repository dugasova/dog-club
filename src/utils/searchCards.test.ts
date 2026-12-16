import { describe, expect, it } from 'vitest';

import type { CardData } from '@/types';

import { searchCards } from './searchCards';

const card = (overrides: Partial<CardData> = {}): CardData => ({
  id: 1,
  rating: 4.5,
  price: 10,
  code: 'KBL-1',
  desc: 'Chicken kibble for dogs',
  imgSrc: 'kibble.png',
  ...overrides,
});

const list = [
  card({ id: 1, desc: 'Chicken kibble for dogs' }),
  card({ id: 2, desc: 'Beef stew for cats' }),
  card({ id: 3, desc: 'Salmon KIBBLE for puppies' }),
];

// most cards keep the brand name as is; the translation only matters for keys
const identity = (key: string) => key;

describe('searchCards', () => {
  it('returns the same list for an empty query', () => {
    expect(searchCards(list, '', identity)).toBe(list);
  });

  it('does not filter until the query reaches 3 characters', () => {
    expect(searchCards(list, 'ki', identity)).toBe(list);
  });

  it('filters by description, case-insensitively', () => {
    expect(searchCards(list, 'kib', identity)).toEqual([list[0], list[2]]);
    expect(searchCards(list, 'KIBBLE', identity)).toEqual([list[0], list[2]]);
  });

  it('ignores spaces around the query', () => {
    expect(searchCards(list, '  stew  ', identity)).toEqual([list[1]]);
    expect(searchCards(list, '  ki  ', identity)).toBe(list);
  });

  it('returns an empty list when nothing matches', () => {
    expect(searchCards(list, 'tuna', identity)).toEqual([]);
  });

  it('searches the translated name, not the translation key', () => {
    const keyed = [card({ id: 1, desc: 'nutrition.desc1' }), card({ id: 2, desc: 'Royal Canin' })];
    const translate = (key: string) => (key === 'nutrition.desc1' ? 'Сухий корм для собак' : key);

    expect(searchCards(keyed, 'сухий', translate)).toEqual([keyed[0]]);
    expect(searchCards(keyed, 'desc1', translate)).toEqual([]);
    expect(searchCards(keyed, 'royal', translate)).toEqual([keyed[1]]);
  });
});
