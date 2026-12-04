import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import HappyCustomerCard from './HappyCustomerCard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const bones = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('.rating-stars__icon'));

describe('HappyCustomerCard', () => {
  it('renders the customer name, comment and photo', () => {
    render(
      <ul>
        <HappyCustomerCard id={1} name="Olha" comment="Great food!" img="olha.png" rating={4} />
      </ul>,
    );

    expect(screen.getByRole('heading', { name: 'Olha' })).toBeInTheDocument();
    expect(screen.getByText('Great food!')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Olha' })).toHaveAttribute('src', 'olha.png');
  });

  it('shows the rating as five bones, filled up to the rating', () => {
    const { container } = render(
      <ul>
        <HappyCustomerCard id={1} name="Olha" comment="Great food!" img="olha.png" rating={3} />
      </ul>,
    );

    expect(screen.getByRole('img', { name: 'rating.label' })).toBeInTheDocument();
    const icons = bones(container);
    expect(icons).toHaveLength(5);
    expect(icons.slice(0, 3).every((bone) => bone.getAttribute('src')?.includes('%23FFAA00'))).toBe(
      true,
    );
    expect(icons.slice(3).every((bone) => bone.getAttribute('src')?.includes('%23F1F3FF'))).toBe(
      true,
    );
  });
});
