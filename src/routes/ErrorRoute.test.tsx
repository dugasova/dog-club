import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';

import ErrorRoute from './ErrorRoute';

// "*" catches every address the site doesn't have, as in router.tsx
const renderUnknownPage = () => {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>home page</p> },
      { path: '*', element: <ErrorRoute /> },
    ],
    { initialEntries: ['/abracadabra'] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

describe('ErrorRoute (404)', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('says the page was not found, as the only h1', () => {
    renderUnknownPage();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(en.notFound.title);
    expect(screen.getByText(en.notFound.text)).toBeInTheDocument();
  });

  it('names the tab "Page not found"', () => {
    renderUnknownPage();

    expect(document.title).toBe(`${en.pageTitles.notFound} — Dog Club`);
  });

  it('leads back to the home page with a link', async () => {
    const user = userEvent.setup();
    const router = renderUnknownPage();

    const home = screen.getByRole('link', { name: en.notFound.home });
    expect(home).toHaveAttribute('href', '/');

    await user.click(home);
    expect(router.state.location.pathname).toBe('/');
    expect(screen.getByText('home page')).toBeInTheDocument();
  });

  it('is translated', async () => {
    renderUnknownPage();

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(uk.notFound.title);
    expect(screen.getByText(uk.notFound.text)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: uk.notFound.home })).toBeInTheDocument();
    expect(document.title).toBe(`${uk.pageTitles.notFound} — Dog Club`);
  });
});
