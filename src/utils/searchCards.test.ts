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

describe('searchCards', () => {
  it('returns the same list for an empty query', () => {
    expect(searchCards(list, '')).toBe(list);
  });

  it('does not filter until the query reaches 3 characters', () => {
    expect(searchCards(list, 'ki')).toBe(list);
  });

  it('filters by description, case-insensitively', () => {
    expect(searchCards(list, 'kib')).toEqual([list[0], list[2]]);
    expect(searchCards(list, 'KIBBLE')).toEqual([list[0], list[2]]);
  });

  it('ignores spaces around the query', () => {
    expect(searchCards(list, '  stew  ')).toEqual([list[1]]);
    expect(searchCards(list, '  ki  ')).toBe(list);
  });

  it('returns an empty list when nothing matches', () => {
    expect(searchCards(list, 'tuna')).toEqual([]);
  });
});
