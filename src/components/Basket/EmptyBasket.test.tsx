import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import EmptyBasket from './EmptyBasket';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderEmptyBasket = () => {
  const router = createMemoryRouter(
    [
      { path: '/basket', element: <EmptyBasket /> },
      { path: '/happy-customer', element: <p>shop page</p> },
    ],
    { initialEntries: ['/basket'] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

describe('EmptyBasket', () => {
  it('renders the empty basket message', () => {
    renderEmptyBasket();

    expect(screen.getByRole('heading', { name: 'empty.title' })).toBeInTheDocument();
    expect(screen.getByText('empty.empty')).toBeInTheDocument();
    expect(screen.getByText('empty.desc')).toBeInTheDocument();
  });

  it('links to the shop page', async () => {
    const user = userEvent.setup();
    const router = renderEmptyBasket();

    const link = screen.getByRole('link', { name: 'basket.goToPurchases' });
    expect(link).toHaveAttribute('href', '/happy-customer');

    await user.click(link);
    expect(router.state.location.pathname).toBe('/happy-customer');
    expect(screen.getByText('shop page')).toBeInTheDocument();
  });
});
