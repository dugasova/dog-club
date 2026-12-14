import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import FooterForm from './FooterForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { name?: string }) =>
      options?.name ? `${key}:${options.name}` : key,
  }),
}));

describe('FooterForm', () => {
  it('gives the fields accessible names', () => {
    render(<FooterForm />);

    expect(screen.getByRole('textbox', { name: 'footer.form.name' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'footer.form.message' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'footer.form.privacyAgree' })).toBeInTheDocument();
  });

  it('shows linked errors when submitting an empty form', async () => {
    const user = userEvent.setup();
    render(<FooterForm />);

    await user.click(screen.getByRole('button', { name: 'footer.form.contactUs' }));

    const name = screen.getByRole('textbox', { name: 'footer.form.name' });
    await waitFor(() => expect(name).toHaveAttribute('aria-invalid', 'true'));
    expect(name).toHaveAccessibleDescription('experts.form.validation.nameMin');
    expect(
      screen.getByRole('textbox', { name: 'footer.form.message' }),
    ).toHaveAccessibleDescription('footer.form.validation.messageRequired');
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription(
      'experts.form.validation.privacyRequired',
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('does not accept a message made of spaces', async () => {
    const user = userEvent.setup();
    render(<FooterForm />);

    await user.type(screen.getByRole('textbox', { name: 'footer.form.name' }), 'Olha');
    await user.type(screen.getByRole('textbox', { name: 'footer.form.message' }), '   ');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'footer.form.contactUs' }));

    expect(await screen.findByText('footer.form.validation.messageRequired')).toBeInTheDocument();
  });

  it('sends valid data, shows a success message and resets the form', async () => {
    const user = userEvent.setup();
    render(<FooterForm />);

    const name = screen.getByRole('textbox', { name: 'footer.form.name' });
    const message = screen.getByRole('textbox', { name: 'footer.form.message' });
    await user.type(name, 'Olha');
    await user.type(message, 'Hello!');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'footer.form.contactUs' }));

    expect(await screen.findByRole('button', { name: 'footer.form.sending' })).toBeDisabled();

    expect(await screen.findByRole('status', {}, { timeout: 3000 })).toHaveTextContent(
      'footer.form.success:Olha',
    );
    expect(name).toHaveValue('');
    expect(message).toHaveValue('');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'footer.form.contactUs' })).toBeEnabled();
  });

  it('toggles its own checkbox when the privacy label is clicked', async () => {
    const user = userEvent.setup();
    render(<FooterForm />);

    await user.click(screen.getByText('footer.form.privacyAgree'));

    expect(screen.getByRole('checkbox')).toBeChecked();
  });
});
