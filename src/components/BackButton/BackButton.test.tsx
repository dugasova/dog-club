import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';

import BackButton from './BackButton';

// a real router, so "Back" really moves through history
const renderButton = (history: string[] = ['/page']) => {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>home page</p> },
      { path: '/services', element: <p>services page</p> },
      { path: '/page', element: <BackButton /> },
    ],
    { initialEntries: history, initialIndex: history.length - 1 },
  );
  const { container } = render(<RouterProvider router={router} />);
  return { router, container };
};

describe('BackButton', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows "Back" as the visible name of a plain button', () => {
    renderButton();

    const back = screen.getByRole('button', { name: en.common.back });
    expect(back).toHaveAttribute('type', 'button');
    expect(back).not.toHaveAttribute('aria-label');
  });

  it('hides the decorative arrow from screen readers', () => {
    const { container } = renderButton();

    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('goes to Home when the page was opened directly', async () => {
    const user = userEvent.setup();
    const { router } = renderButton(['/page']);

    await user.click(screen.getByRole('button', { name: en.common.back }));

    expect(router.state.location.pathname).toBe('/');
    expect(screen.getByText('home page')).toBeInTheDocument();
  });

  it('goes back to the previous page of the site', async () => {
    const user = userEvent.setup();
    const { router } = renderButton(['/services', '/page']);

    await user.click(screen.getByRole('button', { name: en.common.back }));

    expect(router.state.location.pathname).toBe('/services');
    expect(screen.getByText('services page')).toBeInTheDocument();
  });

  it('translates the button text', async () => {
    renderButton();

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByRole('button', { name: uk.common.back })).toBeInTheDocument();
  });
});
