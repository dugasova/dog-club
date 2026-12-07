import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import SignUp from './SignUp';

const navigate = vi.fn();
const signUp = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigate,
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/context/useAuth', () => ({
  useAuth: () => ({ signUp }),
}));

describe('SignUp', () => {
  beforeEach(() => {
    navigate.mockClear();
    signUp.mockReset();
  });

  const fillAndSubmit = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(screen.getByLabelText('auth.email'), 'olha@example.com');
    await user.type(screen.getByLabelText('auth.password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'signup.button' }));
  };

  it('signs up and navigates to the account page on success', async () => {
    signUp.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<SignUp />);

    await fillAndSubmit(user);

    expect(signUp).toHaveBeenCalledWith('olha@example.com', 'secret123');
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/account'));
  });

  it('announces a translated error inside the form when sign up fails', async () => {
    signUp.mockRejectedValue({ code: 'auth/email-already-in-use' });
    const user = userEvent.setup();
    const { container } = render(<SignUp />);

    await fillAndSubmit(user);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('auth.errors.emailInUse');
    expect(container.querySelector('form')).toContainElement(alert);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('sends one request and disables the button while signing up', async () => {
    let finish!: () => void;
    signUp.mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const user = userEvent.setup();
    render(<SignUp />);

    await fillAndSubmit(user);
    const button = screen.getByRole('button', { name: 'signup.submitting' });
    await user.click(button);

    expect(signUp).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();

    finish();
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/account'));
  });

  it('describes the password rule and asks for a new password', () => {
    render(<SignUp />);

    const password = screen.getByLabelText('auth.password');
    expect(password).toHaveAccessibleDescription('auth.passwordHint');
    expect(password).toHaveAttribute('minlength', '6');
    expect(password).toHaveAttribute('autocomplete', 'new-password');
    expect(screen.getByLabelText('auth.email')).toHaveAttribute('autocomplete', 'email');
  });

  it('renders a link to the login page', () => {
    render(<SignUp />);

    const link = screen.getByRole('link', { name: 'signup.loginLink' });
    expect(link).toHaveAttribute('href', '/login');
  });
});
