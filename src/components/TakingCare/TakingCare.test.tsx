import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';

import TakingCare from './TakingCare';

// a real router, so the "Explore more" link really changes the page
const renderSection = () => {
  const router = createMemoryRouter([
    { path: '/', element: <TakingCare /> },
    { path: '/takingcare', element: <p>taking care page</p> },
  ]);
  const { container } = render(<RouterProvider router={router} />);
  return { router, container };
};

describe('TakingCare (home hero)', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('has the home page title as the only h1', () => {
    renderSection();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    // white-space: pre-line in the styles turns this \n into a line break
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(en.takingcare.title);
    expect(en.takingcare.title).toContain('\n');
  });

  it('hides the decorative dogs, paws and arrow from screen readers', () => {
    const { container } = renderSection();

    const images = container.querySelectorAll('img');
    expect(images.length).toBeGreaterThan(0);
    images.forEach((img) => expect(img).toHaveAttribute('alt', ''));
  });

  it('links to the taking care page with "Explore more"', async () => {
    const user = userEvent.setup();
    const { router } = renderSection();

    // a link, not a button: it can be opened in a new tab and shows its address
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    const link = screen.getByRole('link', { name: en.takingcare.button });
    expect(link).toHaveAttribute('href', '/takingcare');

    await user.click(link);
    expect(router.state.location.pathname).toBe('/takingcare');
    expect(screen.getByText('taking care page')).toBeInTheDocument();
  });

  it('translates the title and the link', async () => {
    renderSection();

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uk.takingcare.title);
    expect(screen.getByRole('link', { name: uk.takingcare.button })).toBeInTheDocument();
  });
});
