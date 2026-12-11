import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NutritionProvider } from './NutritionContext';
import { type SortOption, useNutrition } from './useNutrition';

const { mockCards } = vi.hoisted(() => ({
  mockCards: [
    { id: 1, code: 'A', rating: 3, desc: 'Banana kibble', price: 30, imgSrc: 'a.png' },
    { id: 2, code: 'B', rating: 5, desc: 'Apple kibble', price: 10, imgSrc: 'b.png' },
    { id: 3, code: 'C', rating: 1, desc: 'Cherry kibble', price: 20, imgSrc: 'c.png' },
  ],
}));

vi.mock('../data', () => ({ CardData: mockCards }));

// per-test translations; anything missing falls back to the key, like i18next does
let translations: Record<string, string> = {};

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => translations[key] ?? key,
    i18n: { language: 'en' },
  }),
}));

beforeEach(() => {
  translations = {};
});

const sortOptions: SortOption[] = [
  'Popularity',
  'Cheaper first',
  'More expensive first',
  'By name',
  'New ones first',
];

function Consumer() {
  const { cardsData, sortOption, setSortOption } = useNutrition();
  return (
    <div>
      <p data-testid="current-option">{sortOption}</p>
      <p data-testid="order">{cardsData.map((c) => c.id).join(',')}</p>
      {sortOptions.map((option) => (
        <button key={option} onClick={() => setSortOption(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

const renderConsumer = () =>
  render(
    <NutritionProvider>
      <Consumer />
    </NutritionProvider>,
  );

describe('NutritionProvider', () => {
  it('defaults to sorting by popularity (highest rating first)', () => {
    renderConsumer();

    expect(screen.getByTestId('current-option')).toHaveTextContent('Popularity');
    expect(screen.getByTestId('order')).toHaveTextContent('2,1,3');
  });

  it('sorts by price ascending for "Cheaper first"', async () => {
    const user = userEvent.setup();
    renderConsumer();

    await user.click(screen.getByRole('button', { name: 'Cheaper first' }));

    expect(screen.getByTestId('order')).toHaveTextContent('2,3,1');
  });

  it('sorts by price descending for "More expensive first"', async () => {
    const user = userEvent.setup();
    renderConsumer();

    await user.click(screen.getByRole('button', { name: 'More expensive first' }));

    expect(screen.getByTestId('order')).toHaveTextContent('1,3,2');
  });

  it('sorts alphabetically by description for "By name"', async () => {
    const user = userEvent.setup();
    renderConsumer();

    await user.click(screen.getByRole('button', { name: 'By name' }));

    expect(screen.getByTestId('order')).toHaveTextContent('2,1,3');
  });

  it('sorts "By name" using the translated names the user sees', async () => {
    // untranslated order would be Apple(2), Banana(1), Cherry(3)
    translations = { 'Apple kibble': 'Zucchini kibble' };
    const user = userEvent.setup();
    renderConsumer();

    await user.click(screen.getByRole('button', { name: 'By name' }));

    expect(screen.getByTestId('order')).toHaveTextContent('1,3,2');
  });

  it('sorts by id descending for "New ones first"', async () => {
    const user = userEvent.setup();
    renderConsumer();

    await user.click(screen.getByRole('button', { name: 'New ones first' }));

    expect(screen.getByTestId('order')).toHaveTextContent('3,2,1');
  });
});
