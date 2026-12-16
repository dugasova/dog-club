import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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

const translations: Record<string, string> = { 'nutrition.desc1': 'Turkey and lamb dry food' };

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    // keep the interpolated name visible so tests can check it
    t: (key: string, options?: { name?: string }) =>
      options?.name ? `${key}: ${options.name}` : (translations[key] ?? key),
  }),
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

    expect(dispatch).toHaveBeenCalledWith({ type: 'ADD_ITEM', item: card });
  });

  it('shows the translated name but puts the translation key into the cart', async () => {
    const user = userEvent.setup();
    const keyed = { ...card, desc: 'nutrition.desc1' };
    render(
      <ul>
        <NutritionCard card={keyed} />
      </ul>,
    );

    expect(screen.getByText('Turkey and lamb dry food')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'nutrition.buy' })).toHaveAccessibleDescription(
      'Turkey and lamb dry food',
    );

    await user.click(screen.getByRole('button', { name: 'nutrition.buy' }));

    // the key, so the cart can show the name in whatever language is active later
    expect(dispatch).toHaveBeenCalledWith({
      type: 'ADD_ITEM',
      item: expect.objectContaining({ desc: 'nutrition.desc1' }),
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      'nutrition.addedStatus: Turkey and lamb dry food',
    );
  });

  it('links the buy button to the product name', () => {
    render(<NutritionCard card={card} />);

    expect(screen.getByRole('button', { name: 'nutrition.buy' })).toHaveAccessibleDescription(
      'Chicken kibble for dogs',
    );
  });

  describe('feedback after adding to cart', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    // fireEvent is synchronous, so it doesn't wait on the fake clock like userEvent does
    const setup = () =>
      render(
        <ul>
          <NutritionCard card={card} />
        </ul>,
      );
    const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

    it('starts with the buy label and an empty status', () => {
      setup();

      expect(screen.getByRole('button', { name: 'nutrition.buy' })).toBeInTheDocument();
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('switches the label to "added" and announces the product after a click', () => {
      setup();

      click('nutrition.buy');

      expect(screen.getByRole('button', { name: 'nutrition.added' })).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent(
        'nutrition.addedStatus: Chicken kibble for dogs',
      );
    });

    it('goes back to the buy label after 2 seconds', () => {
      setup();

      click('nutrition.buy');
      act(() => vi.advanceTimersByTime(1999));
      expect(screen.getByRole('button', { name: 'nutrition.added' })).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(1));

      expect(screen.getByRole('button', { name: 'nutrition.buy' })).toBeInTheDocument();
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('still adds another item when clicked while showing "added"', () => {
      setup();

      click('nutrition.buy');
      click('nutrition.added');

      expect(dispatch).toHaveBeenCalledTimes(2);
    });

    it('clears the timer when the card unmounts', () => {
      const { unmount } = setup();

      click('nutrition.buy');
      expect(vi.getTimerCount()).toBe(1);

      unmount();

      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
