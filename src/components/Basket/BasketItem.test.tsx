import { act, render, screen } from '@testing-library/react';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';
import type { CartItem } from '@/types';

import BasketItem from './BasketItem';

// real translations here: the point is that names follow the active language
const item = (overrides: Partial<CartItem> = {}): CartItem => ({
  id: 1,
  price: 120,
  imgSrc: 'food.png',
  code: '37875',
  rating: 5,
  desc: 'nutrition.desc1',
  quantity: 1,
  ...overrides,
});

const renderItem = (cartItem: CartItem) =>
  render(
    <ul>
      <BasketItem item={cartItem} onChangeQuantity={vi.fn()} onRemove={vi.fn()} />
    </ul>,
  );

describe('BasketItem language', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows the translated product name, not the key', () => {
    renderItem(item());

    expect(screen.getByText(en.nutrition.desc1)).toBeInTheDocument();
    expect(screen.queryByText('nutrition.desc1')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: en.nutrition.desc1 })).toBeInTheDocument();
  });

  it('switches the name when the language changes', async () => {
    renderItem(item());

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByText(uk.nutrition.desc1)).toBeInTheDocument();
    expect(screen.queryByText(en.nutrition.desc1)).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: uk.basket.increase.replace('{{name}}', uk.nutrition.desc1),
      }),
    ).toBeInTheDocument();
  });

  it('keeps a brand name that has no translation as is', async () => {
    renderItem(item({ desc: 'Royal Canin Mini Adult' }));

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByText('Royal Canin Mini Adult')).toBeInTheDocument();
  });
});
