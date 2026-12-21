import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { CartItem } from '@/types';

import Basket from './Basket';

const { placeOrder } = vi.hoisted(() => ({ placeOrder: vi.fn() }));

const dispatch = vi.fn();
const navigate = vi.fn();
let cartItems: CartItem[] = [];
let authUser: { email: string | null; uid: string } | null = null;

const item = (overrides: Partial<CartItem> = {}): CartItem => ({
  id: 1,
  price: 10,
  imgSrc: 'kibble.png',
  code: 'KBL-1',
  rating: 4,
  desc: 'Chicken kibble',
  quantity: 1,
  ...overrides,
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) =>
      opts ? `${key} ${JSON.stringify(opts)}` : key,
  }),
}));

// the real router, so links work; only navigate() is replaced
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useNavigate: () => navigate,
}));

vi.mock('@/context/useCart', () => ({
  useCart: () => ({ state: { items: cartItems }, dispatch }),
}));

vi.mock('@/context/useAuth', () => ({
  useAuth: () => ({ user: authUser }),
}));

vi.mock('@/services/orders', () => ({
  placeOrder: placeOrder,
}));

describe('Basket', () => {
  beforeEach(() => {
    dispatch.mockClear();
    navigate.mockClear();
    placeOrder.mockReset();
    cartItems = [];
    authUser = null;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('places only one order when checkout is clicked twice', async () => {
    cartItems = [item({ id: 1 })];
    authUser = { email: 'olha@example.com', uid: 'user-1' };
    let finish!: () => void;
    placeOrder.mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    const checkout = screen.getByRole('button', { name: 'basket.checkout' });
    await user.click(checkout);
    await user.click(checkout);

    expect(placeOrder).toHaveBeenCalledTimes(1);
    expect(checkout).toBeDisabled();

    finish();
    expect(await screen.findByText('basket.modalSuccess')).toBeInTheDocument();
  });

  it('redirects to /login 3 seconds after a logged-out checkout', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    cartItems = [item({ id: 1 })];
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: 'basket.checkout' }));
    act(() => vi.advanceTimersByTime(3000));

    expect(navigate).toHaveBeenCalledWith('/login', { state: { from: '/basket' } });
  });

  it('unmounts cleanup: does not call navigate if the component unmounts before the 3-second delay', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    cartItems = [item({ id: 1 })];
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { unmount } = render(<Basket />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole('button', { name: 'basket.checkout' }));
    unmount();
    act(() => vi.advanceTimersByTime(3000));
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not redirect to the account when placing the order fails', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    cartItems = [item({ id: 1 })];
    authUser = { email: 'olha@example.com', uid: 'user-1' };
    placeOrder.mockRejectedValue(new Error('network error'));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: 'basket.checkout' }));
    expect(await screen.findByText('basket.modalError')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3000));

    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not place an order when the user has no email', async () => {
    cartItems = [item({ id: 1 })];
    authUser = { email: null, uid: 'user-1' };
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: 'basket.checkout' }));

    expect(placeOrder).not.toHaveBeenCalled();
    expect(await screen.findByText('basket.modalError')).toBeInTheDocument();
  });

  it('links back to the home page and the shop, and checks out with a button', () => {
    cartItems = [item()];
    render(<Basket />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: 'basket.goToHome' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'basket.goToPurchases' })).toHaveAttribute(
      'href',
      '/happy-customer',
    );
    expect(screen.getByRole('button', { name: 'basket.checkout' })).toBeInTheDocument();
  });

  it('shows the empty basket view when there are no items', () => {
    const { container } = render(<Basket />, { wrapper: MemoryRouter });

    expect(screen.getByRole('heading', { name: 'empty.title' })).toBeInTheDocument();
    expect(container.querySelector('.basket-items-list')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'basket.checkout' })).not.toBeInTheDocument();
  });

  it('renders cart items with their details and the total price', () => {
    cartItems = [
      item({ id: 1, quantity: 2, price: 10 }),
      item({ id: 2, desc: 'Beef chunks', price: 5, quantity: 1 }),
    ];
    render(<Basket />, { wrapper: MemoryRouter });

    expect(screen.getByText('Chicken kibble')).toBeInTheDocument();
    expect(screen.getByText('Beef chunks')).toBeInTheDocument();
    expect(screen.getByText('basket.totalPrice: $25.00')).toBeInTheDocument();
  });

  it('shows the product code with a label and the rating as stars', () => {
    cartItems = [item({ id: 1, rating: 3 })];
    const { container } = render(<Basket />, { wrapper: MemoryRouter });

    expect(screen.getByText('nutrition.code: KBL-1')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /^rating\.label .*"rating":3/ })).toBeInTheDocument();
    expect(container.querySelectorAll('.rating-stars__icon')).toHaveLength(5);
    expect(container.querySelectorAll('.rating-stars__icon--faded')).toHaveLength(2);
  });

  it('shows the product name once', () => {
    cartItems = [item({ id: 1, desc: 'Same text' })];
    render(<Basket />, { wrapper: MemoryRouter });

    expect(screen.getAllByText('Same text')).toHaveLength(1);
  });

  it('keeps the clear cart button outside the items list', () => {
    cartItems = [item({ id: 1 })];
    const { container } = render(<Basket />, { wrapper: MemoryRouter });

    const list = container.querySelector('.basket-items-list');
    expect(list?.querySelectorAll(':scope > :not(li)')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'basket.clearCart' })).toBeInTheDocument();
  });

  it('increments the quantity when the plus button is clicked', async () => {
    cartItems = [item({ id: 1, quantity: 2 })];
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: /^basket\.increase/ }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'UPDATE_QUANTITY', id: 1, quantity: 3 });
  });

  it('decrements the quantity when the minus button is clicked', async () => {
    cartItems = [item({ id: 1, quantity: 2 })];
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: /^basket\.decrease/ }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'UPDATE_QUANTITY', id: 1, quantity: 1 });
  });

  it('removes the item instead of going below quantity 1', async () => {
    cartItems = [item({ id: 1, quantity: 1 })];
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: /^basket\.decrease/ }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'REMOVE_ITEM', id: 1 });
  });

  it('removes an individual item via the remove button', async () => {
    cartItems = [item({ id: 1 })];
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: 'basket.remove' }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'REMOVE_ITEM', id: 1 });
  });

  it('clears the cart via the clear cart button', async () => {
    cartItems = [item({ id: 1 }), item({ id: 2 })];
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: 'basket.clearCart' }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'CLEAR_CART' });
  });

  it('shows a login redirect message when checking out while logged out', async () => {
    cartItems = [item({ id: 1 })];
    authUser = null;
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: 'basket.checkout' }));

    expect(await screen.findByText('basket.modalRedirect')).toBeInTheDocument();
  });

  it('places the order, clears the cart and shows a success message when checking out while logged in', async () => {
    cartItems = [item({ id: 1, price: 10, quantity: 2 })];
    authUser = { email: 'olha@example.com', uid: 'user-1' };
    placeOrder.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: 'basket.checkout' }));

    expect(await screen.findByText('basket.modalSuccess')).toBeInTheDocument();
    expect(placeOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'olha@example.com',
        userId: 'user-1',
        orderId: expect.any(String),
        items: cartItems,
        totalPrice: 20,
        totalItems: 2,
      }),
    );
    expect(dispatch).toHaveBeenCalledWith({ type: 'CLEAR_CART' });
  });

  it('shows an error message when placing the order fails', async () => {
    cartItems = [item({ id: 1, price: 10, quantity: 1 })];
    authUser = { email: 'olha@example.com', uid: 'user-1' };
    placeOrder.mockRejectedValue(new Error('network error'));
    const user = userEvent.setup();
    render(<Basket />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: 'basket.checkout' }));

    expect(await screen.findByText('basket.modalError')).toBeInTheDocument();
  });
});
