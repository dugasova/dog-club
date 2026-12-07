import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Login from './Login';

const navigate = vi.fn();
const logIn = vi.fn();

let locationState: unknown = null;

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigate,
  useLocation: () => ({ state: locationState }),
  Link: ({ to, state, children }: { to: string; state?: unknown; children: React.ReactNode }) => (
    <a href={to} data-state={JSON.stringify(state ?? null)}>
      {children}
    </a>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/context/useAuth', () => ({
  useAuth: () => ({ logIn }),
}));

describe('Login', () => {
  beforeEach(() => {
    navigate.mockClear();
    logIn.mockReset();
    locationState = null;
  });

  const fillAndSubmit = async (
    user: ReturnType<typeof userEvent.setup>,
    password = 'secret123',
  ) => {
    await user.type(screen.getByLabelText('auth.email'), 'olha@example.com');
    await user.type(screen.getByLabelText('auth.password'), password);
    await user.click(screen.getByRole('button', { name: 'login.button' }));
  };

  it('logs in and navigates to the account page on success', async () => {
    logIn.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<Login />);

    await fillAndSubmit(user);

    expect(logIn).toHaveBeenCalledWith('olha@example.com', 'secret123');
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/account', { replace: true }));
  });

  it('announces a translated error when login fails', async () => {
    logIn.mockRejectedValue({ code: 'auth/invalid-credential' });
    const user = userEvent.setup();
    render(<Login />);

    await fillAndSubmit(user, 'wrong-password');

    expect(await screen.findByRole('alert')).toHaveTextContent('auth.errors.invalidCredential');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('sends one request and disables the button while logging in', async () => {
    let finish!: () => void;
    logIn.mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const user = userEvent.setup();
    render(<Login />);

    await fillAndSubmit(user);
    const button = screen.getByRole('button', { name: 'login.submitting' });
    await user.click(button);

    expect(logIn).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();

    finish();
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/account', { replace: true }));
  });

  it('re-enables the button after a failed attempt', async () => {
    logIn.mockRejectedValue({ code: 'auth/network-request-failed' });
    const user = userEvent.setup();
    render(<Login />);

    await fillAndSubmit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('auth.errors.network');
    expect(screen.getByRole('button', { name: 'login.button' })).toBeEnabled();
  });

  it('lets password managers fill the fields', () => {
    render(<Login />);

    expect(screen.getByLabelText('auth.email')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('auth.password')).toHaveAttribute(
      'autocomplete',
      'current-password',
    );
  });

  it('returns to the page the user came from', async () => {
    locationState = { from: '/basket' };
    logIn.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<Login />);

    await fillAndSubmit(user);

    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/basket', { replace: true }));
  });

  it('passes the return address on to /signup', () => {
    locationState = { from: '/basket' };
    render(<Login />);

    const link = screen.getByRole('link', { name: 'login.signupLink' });
    expect(link).toHaveAttribute('href', '/signup');
    expect(link).toHaveAttribute('data-state', JSON.stringify({ from: '/basket' }));
  });
});
