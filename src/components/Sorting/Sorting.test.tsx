import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Sorting from './Sorting';

const setSortOption = vi.fn();
let sortOption = 'Popularity';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/context/useNutrition', () => ({
  useNutrition: () => ({ sortOption, setSortOption }),
}));

describe('Sorting', () => {
  beforeEach(() => {
    setSortOption.mockClear();
    sortOption = 'Popularity';
  });

  it('renders the sorting title and all options', () => {
    render(<Sorting onClose={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'sorting.title' })).toBeInTheDocument();
    expect(screen.getByText('sorting.options.Cheaper first')).toBeInTheDocument();
    expect(screen.getByText('sorting.options.New ones first')).toBeInTheDocument();
  });

  it('marks the active sort option', () => {
    sortOption = 'By name';
    render(<Sorting onClose={vi.fn()} />);

    expect(screen.getByText('sorting.options.By name').closest('li')).toHaveClass(
      'sorting-item--active',
    );
    expect(screen.getByText('sorting.options.Popularity').closest('li')).not.toHaveClass(
      'sorting-item--active',
    );
  });

  it('selects an option and closes the panel when an item is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<Sorting onClose={onClose} />);

    await user.click(screen.getByText('sorting.options.Cheaper first'));

    expect(setSortOption).toHaveBeenCalledWith('Cheaper first');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes the panel when clicking outside the sorting list', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<Sorting onClose={onClose} />);

    await user.click(screen.getByRole('heading', { name: 'sorting.title' }).closest('.sorting')!);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close the panel when clicking inside the sorting list', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<Sorting onClose={onClose} />);

    await user.click(screen.getByRole('heading', { name: 'sorting.title' }));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('is announced as a modal dialog labelled by its title', () => {
    render(<Sorting onClose={vi.fn()} />);

    const dialog = screen.getByRole('dialog', { name: 'sorting.title' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('heading', { level: 2, name: 'sorting.title' })).toBeInTheDocument();
  });

  it('marks only the active option with aria-current', () => {
    sortOption = 'By name';
    render(<Sorting onClose={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'sorting.options.By name' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('button', { name: 'sorting.options.Popularity' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('moves focus to the active option when it opens', () => {
    sortOption = 'Cheaper first';
    render(<Sorting onClose={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'sorting.options.Cheaper first' })).toHaveFocus();
  });

  it('keeps Tab inside the list of options', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button>before</button>
        <Sorting onClose={vi.fn()} />
        <button>after</button>
      </>,
    );
    const options = within(screen.getByRole('dialog')).getAllByRole('button');

    options[options.length - 1].focus();
    await user.tab();
    expect(options[0]).toHaveFocus();

    await user.tab({ shift: true });
    expect(options[options.length - 1]).toHaveFocus();
  });

  it('keeps focus in the dialog when its title is clicked', async () => {
    const user = userEvent.setup();
    render(<Sorting onClose={vi.fn()} />);

    await user.click(screen.getByRole('heading', { name: 'sorting.title' }));

    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('closes on Escape', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<Sorting onClose={onClose} />);

    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
