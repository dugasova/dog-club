import { act, render, screen, within } from '@testing-library/react';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';

import Contacts from './Contacts';

// real translations: the address and the button text come from translation.json
const renderContacts = () => render(<Contacts />);

describe('Contacts', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('has the page title as its only h1', () => {
    renderContacts();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: en.contacts.title })).toBeInTheDocument();
  });

  it('puts the phone, email and street address inside <address>', () => {
    const { container } = renderContacts();
    const address = container.querySelector('address') as HTMLElement;

    expect(address).toBeInTheDocument();
    expect(within(address).getByRole('link', { name: '+1 (234) 567-890' })).toHaveAttribute(
      'href',
      'tel:+1234567890',
    );
    expect(within(address).getByRole('link', { name: 'info@dogclub.com' })).toHaveAttribute(
      'href',
      'mailto:info@dogclub.com',
    );
    expect(within(address).getByText(en.contacts.address)).toBeInTheDocument();
    // a heading belongs to the section, not to the contact details
    expect(within(address).queryByRole('heading')).not.toBeInTheDocument();
  });

  it('hides the phone and email icons from screen readers', () => {
    const { container } = renderContacts();

    container
      .querySelectorAll('.contacts__icon')
      .forEach((icon) => expect(icon).toHaveAttribute('alt', ''));
  });

  it('shows the full Ukrainian address with a space before the postcode', async () => {
    renderContacts();

    await act(() => i18n.changeLanguage('uk'));

    expect(screen.getByText(uk.contacts.address)).toBeInTheDocument();
    expect(uk.contacts.address).toMatch(/ 12345$/);
  });

  it.each([
    ['Facebook', 'https://facebook.com'],
    ['Instagram', 'https://instagram.com'],
  ])('opens %s in a new tab safely', (name, href) => {
    renderContacts();

    const link = screen.getByRole('link', { name });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('labels the form button for sending, not "Explore more"', () => {
    renderContacts();

    expect(screen.getByRole('button', { name: en.experts.form.submit })).toHaveAttribute(
      'type',
      'submit',
    );
    expect(
      screen.queryByRole('button', { name: en.experts.form.exploreMore }),
    ).not.toBeInTheDocument();
  });
});
