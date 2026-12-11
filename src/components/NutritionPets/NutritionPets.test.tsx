import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import NutritionPets from './NutritionPets';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

vi.mock('@/context/useNutrition', () => ({
  useNutrition: () => ({
    cardsData: [{ id: 1, code: 'A', rating: 3, desc: 'Banana kibble', price: 30, imgSrc: 'a.png' }],
    sortOption: 'Popularity',
    setSortOption: vi.fn(),
  }),
}));

vi.mock('@/context/useCart', () => ({
  useCart: () => ({ dispatch: vi.fn() }),
}));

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
    await user.click(screen.getByRole('button', { name: 'sorting.options.By name' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sortButton).toHaveFocus();
  });
});
