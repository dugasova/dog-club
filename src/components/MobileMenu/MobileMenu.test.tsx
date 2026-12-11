import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import MobileMenu from './MobileMenu';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderMenu = (props = {}) =>
  render(
    <MemoryRouter>
      <MobileMenu {...props} />
    </MemoryRouter>,
  );

describe('MobileMenu', () => {
  it('renders the actions passed as children', () => {
    renderMenu({ children: <button>extra-action</button> });

    expect(screen.getByRole('button', { name: 'extra-action' })).toBeInTheDocument();
  });

  it('renders all four navigation links', () => {
    renderMenu();

    expect(screen.getByRole('link', { name: 'menu.lessTalk' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'menu.services' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'menu.happyCustomer' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'menu.contact' })).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderMenu({ onClose });

    await user.click(screen.getByRole('button'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when a nav link is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderMenu({ onClose });

    await user.click(screen.getByRole('link', { name: 'menu.services' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when a social link is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderMenu({ onClose });

    await user.click(screen.getByRole('link', { name: 'Instagram' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not throw when onClose is not provided', async () => {
    const user = userEvent.setup();
    renderMenu();

    await expect(user.click(screen.getByRole('button'))).resolves.not.toThrow();
  });

  it('opens social links in a new tab safely', () => {
    renderMenu();

    for (const name of ['Instagram', 'Facebook']) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
