import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CartItem } from '@/types';

import Header from './Header';

const navigate = vi.fn();
const logOut = vi.fn();
let authUser: { email: string } | null = null;
let cartItems: CartItem[] = [];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

// the real router, so links work; only navigate() is replaced
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useNavigate: () => navigate,
}));

vi.mock('@/context/useCart', () => ({
  useCart: () => ({ state: { items: cartItems } }),
}));

vi.mock('@/context/useAuth', () => ({
  useAuth: () => ({ user: authUser, logOut }),
}));

vi.mock('../Menu/Menu', () => ({ default: () => <nav data-testid="menu" /> }));
vi.mock('../LanguageButton/LanguageButton', () => ({
  default: () => <button data-testid="lang-btn" />,
}));
vi.mock('../MobileMenu/MobileMenu', () => ({
  default: ({ onClose, children }: { onClose?: () => void; children?: React.ReactNode }) => (
    <div data-testid="mobile-menu">
      <button onClick={onClose}>close-mobile</button>
      {children}
    </div>
  ),
}));

const item = (overrides: Partial<CartItem> = {}): CartItem => ({
  id: 1,
  price: 10,
  imgSrc: '',
  code: 'K1',
  rating: 4,
  desc: 'Good kibble',
  quantity: 1,
  ...overrides,
});

const renderHeader = (onContactUsClick = vi.fn()) =>
  render(<Header onContactUsClick={onContactUsClick} />, { wrapper: MemoryRouter });

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authUser = null;
    cartItems = [];
    logOut.mockResolvedValue(undefined);
  });

  it('shows the basket item count when the cart has items', () => {
    cartItems = [item({ quantity: 2 }), item({ id: 2, quantity: 3 })];
    renderHeader();

    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('hides the basket count badge when the cart is empty', () => {
    renderHeader();

    expect(screen.queryByText(/^\d+$/)).not.toBeInTheDocument();
  });

  it('links to the basket, named by its label rather than the icon', () => {
    renderHeader();

    const basket = screen.getByRole('link', { name: 'header.basket' });
    expect(basket).toHaveAttribute('href', '/basket');
    // the icon is decorative, so the name isn't read twice
    expect(basket.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('links the logo to the home page', () => {
    renderHeader();
    expect(screen.getByRole('link', { name: 'DogClub — home' })).toHaveAttribute('href', '/');
  });

  it('shows login and signup links when logged out', () => {
    authUser = null;
    renderHeader();

    expect(screen.getByRole('link', { name: 'header.login' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'header.signup' })).toHaveAttribute('href', '/signup');
    expect(screen.queryByRole('button', { name: 'header.logout' })).not.toBeInTheDocument();
  });

  it('shows account link and logout button when logged in', () => {
    authUser = { email: 'user@example.com' };
    renderHeader();

    expect(screen.getByRole('link', { name: 'header.account' })).toHaveAttribute(
      'href',
      '/account',
    );
    expect(screen.getByRole('button', { name: 'header.logout' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'header.login' })).not.toBeInTheDocument();
  });

  it('calls logOut and navigates to / when the logout button is clicked', async () => {
    authUser = { email: 'user@example.com' };
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'header.logout' }));

    await waitFor(() => expect(logOut).toHaveBeenCalledTimes(1));
    expect(navigate).toHaveBeenCalledWith('/', { flushSync: true });
    expect(navigate.mock.invocationCallOrder[0]).toBeLessThan(logOut.mock.invocationCallOrder[0]);
  });

  it('calls onContactUsClick when the contact button is clicked', async () => {
    const onContactUsClick = vi.fn();
    const user = userEvent.setup();
    renderHeader(onContactUsClick);

    await user.click(screen.getByRole('button', { name: 'header.contactUs' }));

    expect(onContactUsClick).toHaveBeenCalledTimes(1);
  });

  it('has a contact button in the mobile menu that closes the menu and opens the form', async () => {
    const onContactUsClick = vi.fn();
    const user = userEvent.setup();
    renderHeader(onContactUsClick);

    await user.click(screen.getByRole('button', { name: 'header.openMenu' }));
    const mobileMenu = screen.getByTestId('mobile-menu');
    await user.click(within(mobileMenu).getByRole('button', { name: 'header.contactUs' }));

    expect(screen.queryByTestId('mobile-menu')).not.toBeInTheDocument();
    expect(onContactUsClick).toHaveBeenCalledTimes(1);
  });

  it('opens the mobile menu when the hamburger button is clicked', async () => {
    const user = userEvent.setup();
    renderHeader();
    const hamburger = screen.getByRole('button', { name: 'header.openMenu' });

    expect(screen.queryByTestId('mobile-menu')).not.toBeInTheDocument();
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');

    await user.click(hamburger);

    expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
    expect(hamburger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes the mobile menu when MobileMenu calls onClose', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'header.openMenu' }));
    expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'close-mobile' }));

    expect(screen.queryByTestId('mobile-menu')).not.toBeInTheDocument();
  });

  it('shows auth and language controls in the mobile menu', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'header.openMenu' }));
    const menu = within(screen.getByTestId('mobile-menu'));

    expect(menu.getByRole('link', { name: 'header.login' })).toBeInTheDocument();
    expect(menu.getByRole('link', { name: 'header.signup' })).toBeInTheDocument();
    expect(menu.getByTestId('lang-btn')).toBeInTheDocument();
  });

  it('closes the mobile menu when login is chosen in it', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'header.openMenu' }));
    await user.click(
      within(screen.getByTestId('mobile-menu')).getByRole('link', { name: 'header.login' }),
    );

    expect(screen.queryByTestId('mobile-menu')).not.toBeInTheDocument();
  });
});
