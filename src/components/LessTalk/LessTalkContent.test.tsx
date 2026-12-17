import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';

import LessTalkContent from './LessTalkContent';

// a real router, so "Back" really moves through history
const renderPage = (history: string[] = ['/lesstalk']) => {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>home page</p> },
      { path: '/services', element: <p>services page</p> },
      { path: '/contact', element: <p>contact page</p> },
      { path: '/lesstalk', element: <LessTalkContent /> },
    ],
    { initialEntries: history, initialIndex: history.length - 1 },
  );
  render(<RouterProvider router={router} />);
  return router;
};

describe('LessTalkContent', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('has the page title as h1 and the two sections as h2', () => {
    renderPage();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Less talk');
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      en.lesstalk.section1.title,
      en.lesstalk.section2.title,
    ]);
  });

  it('keeps the line break of the title for the browser to show', () => {
    renderPage();

    // white-space: pre-line in the styles turns this \n into a line break
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(en.lesstalk.title);
    expect(en.lesstalk.title).toContain('\n');
  });

  it('shows "Back" as the visible name of a plain button', () => {
    renderPage();

    const back = screen.getByRole('button', { name: en.common.back });
    expect(back).toHaveAttribute('type', 'button');
    expect(back).not.toHaveAttribute('aria-label');
  });

  it('goes to Home when the page was opened directly', async () => {
    const user = userEvent.setup();
    const router = renderPage(['/lesstalk']);

    await user.click(screen.getByRole('button', { name: en.common.back }));

    expect(router.state.location.pathname).toBe('/');
    expect(screen.getByText('home page')).toBeInTheDocument();
  });

  it('goes back to the previous page of the site', async () => {
    const user = userEvent.setup();
    const router = renderPage(['/services', '/lesstalk']);

    await user.click(screen.getByRole('button', { name: en.common.back }));

    expect(router.state.location.pathname).toBe('/services');
  });

  it('hides the decorative dog, paws and arrow from screen readers', () => {
    const { container } = render(
      <RouterProvider router={createMemoryRouter([{ path: '/', element: <LessTalkContent /> }])} />,
    );

    const images = container.querySelectorAll('img');
    expect(images.length).toBeGreaterThan(0);
    images.forEach((img) => expect(img).toHaveAttribute('alt', ''));
  });

  it('links to the contact page to book a walk', async () => {
    const user = userEvent.setup();
    const router = renderPage();

    const cta = screen.getByRole('link', { name: en.lesstalk.cta });
    expect(cta).toHaveAttribute('href', '/contact');

    await user.click(cta);
    expect(router.state.location.pathname).toBe('/contact');
  });

  it('translates the button texts', async () => {
    renderPage();

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByRole('button', { name: uk.common.back })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: uk.lesstalk.cta })).toBeInTheDocument();
  });
});
