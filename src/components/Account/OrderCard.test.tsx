import { act, render, screen } from '@testing-library/react';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';
import type { Order } from '@/services/orders';

import OrderCard from './OrderCard';

const order = (desc: string): Order => ({
  orderId: 'order-1',
  createdAt: { seconds: 1700000000, nanoseconds: 0 },
  email: 'user@example.com',
  items: [{ id: 1, desc, quantity: 2, price: 120 }],
  totalPrice: 240,
  totalItems: 2,
  userId: 'user-1',
});

describe('OrderCard item names', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('translates a saved key and follows the language', async () => {
    render(<OrderCard order={order('nutrition.desc1')} onDelete={vi.fn()} />);

    expect(screen.getByText(new RegExp(en.nutrition.desc1.slice(0, 20)))).toBeInTheDocument();

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByText(new RegExp(uk.nutrition.desc1.slice(0, 20)))).toBeInTheDocument();
  });

  it('shows an older order saved as plain text unchanged', async () => {
    // orders placed before the fix stored the already translated name
    render(<OrderCard order={order(uk.nutrition.desc1)} onDelete={vi.fn()} />);

    expect(screen.getByText(new RegExp(uk.nutrition.desc1.slice(0, 20)))).toBeInTheDocument();
  });
});
