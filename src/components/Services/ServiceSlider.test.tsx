import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ServiceSlider from './ServiceSlider';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { number?: number; total?: number }) =>
      options?.number ? `${key} ${options.number}/${options.total}` : key,
  }),
}));

const items = [
  { id: 1, title: 'Grooming', src: 'g.svg', description: 'serviceItems.grooming.description' },
  { id: 2, title: 'Nutrition', src: 'n.svg', description: 'serviceItems.nutrition.description' },
  { id: 3, title: 'Training', src: 't.svg', description: 'serviceItems.training.description' },
];

// jsdom has no layout: give the track a width and a scrollTo to record calls
const SLIDE_WIDTH = 300;
const scrollTo = vi.fn();

const renderSlider = (onCardClick = vi.fn()) => {
  const utils = render(<ServiceSlider items={items} onCardClick={onCardClick} />);
  const track = utils.container.querySelector('.service-slider__track') as HTMLElement;
  Object.defineProperty(track, 'clientWidth', { value: SLIDE_WIDTH, configurable: true });
  track.scrollTo = scrollTo as unknown as typeof track.scrollTo;
  return { ...utils, track };
};

const dots = () => screen.getAllByRole('button', { name: /^services\.slide / });

describe('ServiceSlider', () => {
  beforeEach(() => {
    scrollTo.mockClear();
  });

  it('labels the dots as a group, each with its number and the total', () => {
    renderSlider();

    expect(screen.getByRole('group', { name: 'services.slides' })).toBeInTheDocument();
    expect(dots().map((dot) => dot.getAttribute('aria-label'))).toEqual([
      'services.slide 1/3',
      'services.slide 2/3',
      'services.slide 3/3',
    ]);
    dots().forEach((dot) => expect(dot).toHaveAttribute('type', 'button'));
  });

  it('marks only the first dot as current at the start', () => {
    renderSlider();

    expect(dots()[0]).toHaveAttribute('aria-current', 'true');
    expect(dots()[1]).not.toHaveAttribute('aria-current');
    expect(dots()[2]).not.toHaveAttribute('aria-current');
  });

  it('scrolls to the matching slide when a dot is clicked', async () => {
    const user = userEvent.setup();
    renderSlider();

    await user.click(dots()[2]);

    expect(scrollTo).toHaveBeenCalledWith({ left: 2 * SLIDE_WIDTH, behavior: 'smooth' });
  });

  it('moves the current dot when the track is scrolled', () => {
    const { track } = renderSlider();

    track.scrollLeft = SLIDE_WIDTH;
    fireEvent.scroll(track);

    expect(dots()[1]).toHaveAttribute('aria-current', 'true');
    expect(dots()[1]).toHaveClass('service-slider__dot--active');
    expect(dots()[0]).not.toHaveAttribute('aria-current');
  });

  it('passes the whole service to onCardClick', async () => {
    const user = userEvent.setup();
    const onCardClick = vi.fn();
    renderSlider(onCardClick);

    await user.click(screen.getByRole('button', { name: 'serviceItems.nutrition.title' }));

    expect(onCardClick).toHaveBeenCalledWith(items[1]);
  });
});
