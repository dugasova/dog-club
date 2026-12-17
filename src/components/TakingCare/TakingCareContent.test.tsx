import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';

import TakingCareContent from './TakingCareContent';

// a real router, so the links and "Back" really change the page
const renderPage = (history: string[] = ['/takingcare']) => {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>home page</p> },
      { path: '/services', element: <p>services page</p> },
      { path: '/takingcare', element: <TakingCareContent /> },
    ],
    { initialEntries: history, initialIndex: history.length - 1 },
  );
  const { container } = render(<RouterProvider router={router} />);
  return { router, container };
};

describe('TakingCareContent', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('has the page title as h1 and the two sections as h2', () => {
    renderPage();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Taking care');
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      en.takingcare.section1.title,
      en.takingcare.section2.title,
    ]);
  });

  it('keeps the line break of the title for the browser to show', () => {
    renderPage();

    // white-space: pre-line in the styles turns this \n into a line break
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(en.takingcare.title);
    expect(en.takingcare.title).toContain('\n');
  });

  it('shows the intro text', () => {
    renderPage();

    // compare textContent: the default matcher turns the narrow space in "30 000" into a plain one
    expect(
      screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === en.takingcare.intro),
    ).toBeInTheDocument();
  });

  it('has a Back button that leads Home when the page was opened directly', async () => {
    const user = userEvent.setup();
    const { router } = renderPage(['/takingcare']);

    await user.click(screen.getByRole('button', { name: en.common.back }));

    expect(router.state.location.pathname).toBe('/');
  });

  it('hides the decorative dogs, paws and arrow from screen readers', () => {
    const { container } = renderPage();

    const images = container.querySelectorAll('img');
    expect(images.length).toBeGreaterThan(0);
    images.forEach((img) => expect(img).toHaveAttribute('alt', ''));
  });

  it('links to the services page', async () => {
    const user = userEvent.setup();
    const { router } = renderPage();

    const cta = screen.getByRole('link', { name: en.takingcare.cta });
    expect(cta).toHaveAttribute('href', '/services');

    await user.click(cta);
    expect(router.state.location.pathname).toBe('/services');
    expect(screen.getByText('services page')).toBeInTheDocument();
  });

  it('translates the page', async () => {
    renderPage();

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uk.takingcare.title);
    expect(screen.getByRole('button', { name: uk.common.back })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: uk.takingcare.cta })).toBeInTheDocument();
  });
});
