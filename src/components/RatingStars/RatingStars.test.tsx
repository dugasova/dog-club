import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import RatingStars from './RatingStars';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) =>
      opts ? `${key} ${JSON.stringify(opts)}` : key,
  }),
}));

const icons = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLImageElement>('.rating-stars__icon'));

describe('RatingStars', () => {
  it('exposes the rating as a single labelled image', () => {
    render(<RatingStars rating={3} />);

    expect(
      screen.getByRole('img', { name: 'rating.label {"rating":3,"max":5}' }),
    ).toBeInTheDocument();
  });

  it('renders max icons and fades the empty ones by default', () => {
    const { container } = render(<RatingStars rating={3} />);

    expect(icons(container)).toHaveLength(5);
    expect(container.querySelectorAll('.rating-stars__icon--faded')).toHaveLength(2);
  });

  it('uses the custom empty icon instead of fading', () => {
    const { container } = render(
      <RatingStars rating={3} filledIcon="full.svg" emptyIcon="empty.svg" />,
    );

    const sources = icons(container).map((icon) => icon.getAttribute('src'));
    expect(sources).toEqual(['full.svg', 'full.svg', 'full.svg', 'empty.svg', 'empty.svg']);
    expect(container.querySelectorAll('.rating-stars__icon--faded')).toHaveLength(0);
  });

  it('respects a custom max', () => {
    const { container } = render(<RatingStars rating={7} max={10} />);

    expect(icons(container)).toHaveLength(10);
    expect(container.querySelectorAll('.rating-stars__icon--faded')).toHaveLength(3);
  });

  it('adds the parent class next to its own', () => {
    render(<RatingStars rating={4} className="nutri-card__stars" />);

    expect(screen.getByRole('img')).toHaveClass('rating-stars', 'nutri-card__stars');
  });
});
