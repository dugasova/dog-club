import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { CUSTOMERS } from '@/data';

import HappyCustomer from './HappyCustomer';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { number: number; total: number }) =>
      options ? `${key} ${options.number}/${options.total}` : key,
  }),
}));

const dots = () =>
  within(screen.getByRole('group', { name: 'happycustomers.slides' })).getAllByRole('button');

const currentDots = () =>
  dots().flatMap((dot, i) => (dot.getAttribute('aria-current') === 'true' ? [i + 1] : []));

describe('HappyCustomer', () => {
  it('renders the title and a slider of customer cards', () => {
    render(<HappyCustomer />);

    expect(screen.getByRole('heading', { name: 'happycustomers.title' })).toBeInTheDocument();
    // mobile scroll list (all) + desktop visible slice (3)
    expect(screen.getAllByRole('listitem')).toHaveLength(CUSTOMERS.length + 3);
  });

  it('disables the previous button at the start and enables it after moving forward', async () => {
    const user = userEvent.setup();
    render(<HappyCustomer />);

    const prevButton = screen.getByRole('button', { name: 'happycustomers.previous' });
    const nextButton = screen.getByRole('button', { name: 'happycustomers.next' });

    expect(prevButton).toBeDisabled();
    expect(nextButton).not.toBeDisabled();

    await user.click(nextButton);

    expect(prevButton).not.toBeDisabled();
  });

  it('disables the next button once the end of the list is reached', async () => {
    const user = userEvent.setup();
    render(<HappyCustomer />);

    const nextButton = screen.getByRole('button', { name: 'happycustomers.next' });

    await user.click(nextButton);
    await user.click(nextButton);

    expect(nextButton).toBeDisabled();
  });

  it('renders a labelled dot button for every customer', () => {
    render(<HappyCustomer />);

    expect(dots()).toHaveLength(CUSTOMERS.length);
    dots().forEach((dot, i) => {
      expect(dot).toHaveAccessibleName(`happycustomers.slide ${i + 1}/${CUSTOMERS.length}`);
      expect(dot).toHaveAttribute('type', 'button');
    });
  });

  it('marks the dots of the visible customers as current', async () => {
    const user = userEvent.setup();
    render(<HappyCustomer />);

    expect(currentDots()).toEqual([1, 2, 3]);
    expect(dots()[0]).toHaveClass('happy-customer__dot--active');
    expect(dots()[3]).not.toHaveClass('happy-customer__dot--active');

    await user.click(screen.getByRole('button', { name: 'happycustomers.next' }));

    expect(currentDots()).toEqual([2, 3, 4]);
  });

  it('moves the slider when a dot is clicked, stopping at the last full page', async () => {
    const user = userEvent.setup();
    render(<HappyCustomer />);

    await user.click(dots()[1]);
    expect(currentDots()).toEqual([2, 3, 4]);

    await user.click(dots()[CUSTOMERS.length - 1]);
    expect(currentDots()).toEqual([3, 4, 5]);
    expect(screen.getByRole('button', { name: 'happycustomers.next' })).toBeDisabled();
  });

  it('can be driven from the keyboard', async () => {
    const user = userEvent.setup();
    render(<HappyCustomer />);

    dots()[CUSTOMERS.length - 1].focus();
    await user.keyboard('{Enter}');

    expect(currentDots()).toEqual([3, 4, 5]);
  });
});
