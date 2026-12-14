import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import ContactForm from './ContactForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderForm = () => render(<ContactForm submitLabel="send" />);

describe('ContactForm', () => {
  it('gives every field an accessible name from its label', () => {
    renderForm();

    expect(screen.getByRole('textbox', { name: 'experts.form.yourName' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'experts.form.petName' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'experts.form.yourPhone' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'experts.form.yourEmail' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'experts.form.privacyAgree' })).toBeInTheDocument();
  });

  it('hides the decorative icons from screen readers', () => {
    const { container } = renderForm();

    const icons = container.querySelectorAll('img.input-icon');
    expect(icons).toHaveLength(4);
    icons.forEach((icon) => expect(icon).toHaveAttribute('alt', ''));
  });

  it('uses different ids in two forms on the same page', async () => {
    const user = userEvent.setup();
    render(
      <>
        <div data-testid="first">
          <ContactForm submitLabel="send" />
        </div>
        <div data-testid="second">
          <ContactForm submitLabel="send" />
        </div>
      </>,
    );

    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);

    // the label of the second form toggles its own checkbox, not the first one
    const second = within(screen.getByTestId('second'));
    await user.click(second.getByText('experts.form.privacyAgree'));
    expect(second.getByRole('checkbox')).toBeChecked();
    expect(within(screen.getByTestId('first')).getByRole('checkbox')).not.toBeChecked();
  });

  it('marks invalid fields and links them to their error text', async () => {
    const user = userEvent.setup();
    renderForm();

    const name = screen.getByRole('textbox', { name: 'experts.form.yourName' });
    expect(name).not.toHaveAttribute('aria-invalid');
    expect(name).not.toHaveAttribute('aria-describedby');

    await user.click(screen.getByRole('button', { name: 'send' }));

    expect(await screen.findByText('experts.form.validation.nameMin')).toBeInTheDocument();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('experts.form.validation.nameMin');
    expect(
      screen.getByRole('textbox', { name: 'experts.form.petName' }),
    ).toHaveAccessibleDescription('experts.form.validation.petNameRequired');
    expect(
      screen.getByRole('textbox', { name: 'experts.form.yourPhone' }),
    ).toHaveAccessibleDescription('experts.form.validation.invalidPhone');
    expect(
      screen.getByRole('textbox', { name: 'experts.form.yourEmail' }),
    ).toHaveAccessibleDescription('experts.form.validation.invalidEmail');
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription(
      'experts.form.validation.privacyRequired',
    );
  });
});
