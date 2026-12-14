import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CardData } from '@/types';

import NutritionPets from './NutritionPets';

// a tiny "translation" so we can tell translated text from keys
const translations: Record<string, string> = { 'nutrition.desc1': 'Turkey and lamb dry food' };

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { query?: string }) =>
      translations[key] ?? (options?.query !== undefined ? `${key}: ${options.query}` : key),
    i18n: { language: 'en' },
  }),
}));

const card = (id: number, desc: string): CardData => ({
  id,
  code: `C${id}`,
  rating: 3,
  desc,
  price: 10,
  imgSrc: `${id}.png`,
});

// 20 cards: more than two pages of 8
const manyCards = Array.from({ length: 20 }, (_, i) => card(i + 1, `Food ${i + 1}`));

let cardsData: CardData[] = [card(1, 'Banana kibble')];
const setSortOption = vi.fn();

vi.mock('@/context/useNutrition', () => ({
  useNutrition: () => ({ cardsData, sortOption: 'Popularity', setSortOption }),
}));

vi.mock('@/context/useCart', () => ({
  useCart: () => ({ dispatch: vi.fn() }),
}));

const visibleCardCount = (container: HTMLElement) =>
  container.querySelectorAll('.nutri-card-item').length;

beforeEach(() => {
  cardsData = [card(1, 'Banana kibble')];
  setSortOption.mockClear();
});

describe('NutritionPets', () => {
  it('shows the translated page title as the main heading', () => {
    render(<NutritionPets />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'nutrition.pageTitle' }),
    ).toBeInTheDocument();
  });
});

describe('NutritionPets show more / less', () => {
  beforeEach(() => {
    cardsData = manyCards;
  });

  it('shows the first 8 cards and no "show less" button at first', () => {
    const { container } = render(<NutritionPets />);

    expect(visibleCardCount(container)).toBe(8);
    expect(screen.getByRole('button', { name: 'nutrition.more' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'nutrition.less' })).not.toBeInTheDocument();
  });

  it('adds 8 cards per click and hides "show more" when everything is visible', async () => {
    const user = userEvent.setup();
    const { container } = render(<NutritionPets />);

    await user.click(screen.getByRole('button', { name: 'nutrition.more' }));
    expect(visibleCardCount(container)).toBe(16);

    await user.click(screen.getByRole('button', { name: 'nutrition.more' }));
    expect(visibleCardCount(container)).toBe(20);
    expect(screen.queryByRole('button', { name: 'nutrition.more' })).not.toBeInTheDocument();
  });

  it('removes 8 cards per "show less" click but never goes below the first page', async () => {
    const user = userEvent.setup();
    const { container } = render(<NutritionPets />);

    await user.click(screen.getByRole('button', { name: 'nutrition.more' }));
    await user.click(screen.getByRole('button', { name: 'nutrition.more' }));
    await user.click(screen.getByRole('button', { name: 'nutrition.less' }));
    expect(visibleCardCount(container)).toBe(16);

    await user.click(screen.getByRole('button', { name: 'nutrition.less' }));
    expect(visibleCardCount(container)).toBe(8);
    expect(screen.queryByRole('button', { name: 'nutrition.less' })).not.toBeInTheDocument();
  });

  it('starts from the first page again when the search changes', async () => {
    const user = userEvent.setup();
    const { container } = render(<NutritionPets />);

    await user.click(screen.getByRole('button', { name: 'nutrition.more' }));
    expect(visibleCardCount(container)).toBe(16);

    // "Food 1" matches Food 1 and Food 10–19: 11 cards
    await user.type(screen.getByRole('searchbox'), 'Food 1');

    expect(visibleCardCount(container)).toBe(8);
    expect(screen.getByRole('button', { name: 'nutrition.more' })).toBeInTheDocument();
  });
});

describe('NutritionPets search', () => {
  beforeEach(() => {
    cardsData = [card(1, 'Banana kibble'), card(2, 'Beef stew'), card(3, 'nutrition.desc1')];
  });

  it('has an accessible search field', () => {
    render(<NutritionPets />);

    expect(screen.getByRole('searchbox', { name: 'nutrition.searchLabel' })).toBeInTheDocument();
  });

  it('does not filter until the query has 3 characters', async () => {
    const user = userEvent.setup();
    const { container } = render(<NutritionPets />);

    await user.type(screen.getByRole('searchbox'), 'ba');

    expect(visibleCardCount(container)).toBe(3);
  });

  it('filters cards by description', async () => {
    const user = userEvent.setup();
    render(<NutritionPets />);

    await user.type(screen.getByRole('searchbox'), 'stew');

    expect(screen.getByText('Beef stew')).toBeInTheDocument();
    expect(screen.queryByText('Banana kibble')).not.toBeInTheDocument();
  });

  it('searches the translated text, not the translation key', async () => {
    const user = userEvent.setup();
    render(<NutritionPets />);

    await user.type(screen.getByRole('searchbox'), 'turkey');
    expect(screen.getByText('Turkey and lamb dry food')).toBeInTheDocument();

    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'desc1');
    expect(screen.queryByText('Turkey and lamb dry food')).not.toBeInTheDocument();
  });

  it('shows the not-found message with the trimmed query', async () => {
    const user = userEvent.setup();
    const { container } = render(<NutritionPets />);

    await user.type(screen.getByRole('searchbox'), '  tuna  ');

    expect(screen.getByText('nutrition.notFound: tuna')).toBeInTheDocument();
    expect(visibleCardCount(container)).toBe(0);
  });
});

describe('NutritionPets sorting bar', () => {
  it('marks the current option as pressed and applies another one on click', async () => {
    const user = userEvent.setup();
    render(<NutritionPets />);
    const bar = within(screen.getByRole('group', { name: 'sorting.title:' }));

    expect(bar.getByRole('button', { name: 'sorting.options.Popularity' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(bar.getByRole('button', { name: 'sorting.options.By name' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await user.click(bar.getByRole('button', { name: 'sorting.options.By name' }));

    expect(setSortOption).toHaveBeenCalledWith('By name');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('NutritionPets sort dialog', () => {
  it('reports its state on the sort button with aria-expanded', async () => {
    const user = userEvent.setup();
    render(<NutritionPets />);
    const sortButton = screen.getByRole('button', { name: 'sorting.title' });

    expect(sortButton).toHaveAttribute('aria-expanded', 'false');
    await user.click(sortButton);

    expect(sortButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('returns focus to the sort button when the dialog closes with Escape', async () => {
    const user = userEvent.setup();
    render(<NutritionPets />);
    const sortButton = screen.getByRole('button', { name: 'sorting.title' });

    await user.click(sortButton);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sortButton).toHaveFocus();
  });

  it('returns focus to the sort button after an option is chosen', async () => {
    const user = userEvent.setup();
    render(<NutritionPets />);
    const sortButton = screen.getByRole('button', { name: 'sorting.title' });

    await user.click(sortButton);
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'sorting.options.By name' }),
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sortButton).toHaveFocus();
  });
});
