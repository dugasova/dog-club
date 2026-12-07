import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import GuestRoute from './GuestRoute';

let authState: { user: { email: string } | null; loading: boolean };

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/context/useAuth', () => ({
  useAuth: () => authState,
}));

const renderAt = (entry: string | { pathname: string; state: unknown }) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<p>login page</p>} />
          <Route path="/signup" element={<p>signup page</p>} />
        </Route>
        <Route path="/account" element={<p>account page</p>} />
        <Route path="/basket" element={<p>basket page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe('GuestRoute', () => {
  beforeEach(() => {
    authState = { user: null, loading: false };
  });

  it('shows a loading message while the auth state is unknown', () => {
    authState = { user: null, loading: true };
    renderAt('/login');

    expect(screen.getByRole('status')).toHaveTextContent('common.loading');
    expect(screen.queryByText('login page')).not.toBeInTheDocument();
    expect(screen.queryByText('account page')).not.toBeInTheDocument();
  });

  it.each([
    ['/login', 'login page'],
    ['/signup', 'signup page'],
  ])('shows %s to a guest', (path, page) => {
    renderAt(path);

    expect(screen.getByText(page)).toBeInTheDocument();
    expect(screen.queryByText('account page')).not.toBeInTheDocument();
  });

  it.each([['/login'], ['/signup']])('sends a logged-in user from %s to the account', (path) => {
    authState = { user: { email: 'user@example.com' }, loading: false };
    renderAt(path);

    expect(screen.getByText('account page')).toBeInTheDocument();
    expect(screen.queryByText('login page')).not.toBeInTheDocument();
    expect(screen.queryByText('signup page')).not.toBeInTheDocument();
  });

  it('sends a logged-in user back to the page they came from', () => {
    authState = { user: { email: 'user@example.com' }, loading: false };
    renderAt({ pathname: '/login', state: { from: '/basket' } });

    expect(screen.getByText('basket page')).toBeInTheDocument();
    expect(screen.queryByText('account page')).not.toBeInTheDocument();
  });
});
