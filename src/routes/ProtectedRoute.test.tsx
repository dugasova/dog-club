import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProtectedRoute from './ProtectedRoute';

let authState: { user: { email: string } | null; loading: boolean };

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/context/useAuth', () => ({
  useAuth: () => authState,
}));

function LoginProbe() {
  const { state } = useLocation();
  return <p>login page from {(state as { from?: string } | null)?.from}</p>;
}

const renderAccountPage = () =>
  render(
    <MemoryRouter initialEntries={['/account']}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<p>account page</p>} />
        </Route>
        <Route path="/login" element={<LoginProbe />} />
      </Routes>
    </MemoryRouter>,
  );

describe('ProtectedRoute', () => {
  beforeEach(() => {
    authState = { user: null, loading: false };
  });

  it('shows a loading message while the auth state is unknown', () => {
    authState = { user: null, loading: true };
    renderAccountPage();

    expect(screen.getByRole('status')).toHaveTextContent('common.loading');
    expect(screen.queryByText(/login page/)).not.toBeInTheDocument();
    expect(screen.queryByText('account page')).not.toBeInTheDocument();
  });

  it('redirects to the login page and remembers where the user was going', () => {
    renderAccountPage();

    expect(screen.getByText('login page from /account')).toBeInTheDocument();
    expect(screen.queryByText('account page')).not.toBeInTheDocument();
  });

  it('renders the page when the user is logged in', () => {
    authState = { user: { email: 'user@example.com' }, loading: false };
    renderAccountPage();

    expect(screen.getByText('account page')).toBeInTheDocument();
  });
});
