import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import Footer from './Footer';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderFooter = () =>
  render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );

describe('Footer', () => {
  it.each([
    ['Facebook', 'https://www.facebook.com'],
    ['Instagram', 'https://www.instagram.com'],
  ])('links to %s in a new tab safely', (name, href) => {
    renderFooter();

    const link = screen.getByRole('link', { name });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('describes the logos and hides the decorative dog', () => {
    const { container } = renderFooter();

    expect(screen.getAllByRole('img', { name: 'DogClub' })).toHaveLength(2);
    expect(container.querySelector('.footer-pet img')).toHaveAttribute('alt', '');
  });

  it('renders a real contact form', () => {
    const { container } = renderFooter();

    const form = container.querySelector('form.footer-to-contact');
    expect(form).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'footer.form.contactUs' })).toHaveAttribute(
      'type',
      'submit',
    );
  });
});
