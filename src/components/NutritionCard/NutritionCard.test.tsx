import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import NutritionCard from './NutritionCard';

const dispatch = vi.fn();

const card = {
  id: 1,
  code: 'KBL-1',
  desc: 'Chicken kibble for dogs',
  imgSrc: 'kibble.png',
  price: 25,
  rating: 3,
};

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/context/useCart', () => ({
  useCart: () => ({ dispatch }),
}));

describe('NutritionCard', () => {
  beforeEach(() => {
    dispatch.mockClear();
  });

  it('renders the card details and the rating as five stars', () => {
    const { container } = render(
      <ul>
        <NutritionCard card={card} />
      </ul>,
    );

    expect(screen.getByText('nutrition.code: KBL-1')).toBeInTheDocument();
    expect(screen.getByText('$25.00')).toBeInTheDocument();
    expect(screen.getByText(card.desc)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'rating.label' })).toBeInTheDocument();
    expect(container.querySelectorAll('.rating-stars__icon')).toHaveLength(5);
    expect(container.querySelectorAll('.rating-stars__icon--faded')).toHaveLength(5 - card.rating);
  });

  it('dispatches an ADD_ITEM action with the card data when buying', async () => {
    const user = userEvent.setup();
    render(
      <ul>
        <NutritionCard card={card} />
      </ul>,
    );

    await user.click(screen.getByRole('button', { name: 'nutrition.buy' }));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'ADD_ITEM',
      item: { ...card, name: card.desc },
    });
  });

  it('links the buy button to the product name', () => {
    render(<NutritionCard card={card} />);

    expect(screen.getByRole('button', { name: 'nutrition.buy' })).toHaveAccessibleDescription(
      'Chicken kibble for dogs',
    );
  });
});
