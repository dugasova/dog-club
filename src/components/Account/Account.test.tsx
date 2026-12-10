import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Order } from '@/services/orders';

import Account from './Account';

const { subscribeToOrders, deleteOrder } = vi.hoisted(() => ({
  subscribeToOrders: vi.fn(),
  deleteOrder: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@/context/useAuth', () => ({
  useAuth: () => ({ user: authUser }),
}));

vi.mock('@/services/orders', () => ({ subscribeToOrders, deleteOrder }));

let authUser: { email: string; uid: string } | null = null;
const mockUnsubscribe = vi.fn();

const order = (overrides: Partial<Order> = {}): Order => ({
  orderId: 'order-1',
  createdAt: { seconds: 1700000000, nanoseconds: 0 },
  email: 'user@example.com',
  items: [{ desc: 'Chicken kibble', quantity: 2, price: 10 }],
  totalPrice: 20,
  totalItems: 2,
  userId: 'user-1',
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  authUser = null;
  subscribeToOrders.mockReturnValue(mockUnsubscribe);
  deleteOrder.mockResolvedValue(undefined);
});

describe('Account', () => {
  it('renders the page title and a no-orders message when there are no orders', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([]);
      return mockUnsubscribe;
    });

    render(<Account />);

    expect(screen.getByRole('heading', { name: 'account.title' })).toBeInTheDocument();
    expect(screen.getByText('account.noOrders')).toBeInTheDocument();
  });

  it('does not subscribe when the user has no email', () => {
    authUser = null;

    render(<Account />);

    expect(subscribeToOrders).not.toHaveBeenCalled();
  });

  it('subscribes using the user email on mount', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };

    render(<Account />);

    expect(subscribeToOrders).toHaveBeenCalledWith(
      'user@example.com',
      expect.any(Function),
      expect.any(Function),
    );
  });

  it('renders an order card when orders arrive from the subscription', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order()]);
      return mockUnsubscribe;
    });

    render(<Account />);

    expect(screen.getByText('account.orderFrom: user@example.com')).toBeInTheDocument();
    expect(screen.getByText(/\$20\.00/)).toBeInTheDocument();
    expect(screen.getByText(/account\.totalItems/)).toBeInTheDocument();
  });

  it('renders item details within an order', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order()]);
      return mockUnsubscribe;
    });

    render(<Account />);

    expect(screen.getByText('Chicken kibble (x2) - $10.00 account.each')).toBeInTheDocument();
  });

  it('shows "No items found" when an order has an empty items list', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order({ items: [] })]);
      return mockUnsubscribe;
    });

    render(<Account />);

    expect(screen.getByText('account.noItems')).toBeInTheDocument();
  });

  it('unsubscribes from orders when the component unmounts', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };

    const { unmount } = render(<Account />);
    unmount();

    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
  });

  it('renders multiple order cards when multiple orders arrive', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order({ orderId: 'order-1' }), order({ orderId: 'order-2' })]);
      return mockUnsubscribe;
    });

    render(<Account />);

    expect(screen.getAllByText('account.orderFrom: user@example.com')).toHaveLength(2);
  });

  it('updates the order list when the subscription delivers new data', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    let capturedCallback: (o: Order[]) => void;
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      capturedCallback = cb;
      return mockUnsubscribe;
    });

    render(<Account />);

    act(() => capturedCallback([]));
    expect(screen.getByText('account.noOrders')).toBeInTheDocument();

    act(() => capturedCallback([order()]));

    expect(screen.queryByText('account.noOrders')).not.toBeInTheDocument();
    expect(screen.getByText('account.orderFrom: user@example.com')).toBeInTheDocument();
  });

  it('shows a loading status until the first snapshot arrives', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };

    render(<Account />);

    expect(screen.getByRole('status')).toHaveTextContent('common.loading');
    expect(screen.queryByText('account.noOrders')).not.toBeInTheDocument();
  });

  it('shows an error alert when the subscription fails', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    let capturedOnError: (e: Error) => void;
    subscribeToOrders.mockImplementation(
      (_email: string, _cb: (o: Order[]) => void, onError: (e: Error) => void) => {
        capturedOnError = onError;
        return mockUnsubscribe;
      },
    );

    render(<Account />);
    act(() => capturedOnError(new Error('permission-denied')));

    expect(screen.getByRole('alert')).toHaveTextContent('account.loadError');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  describe('deleting an order', () => {
    const renderWithOrders = (orders: Order[]) => {
      authUser = { email: 'user@example.com', uid: 'user-1' };
      subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
        cb(orders);
        return mockUnsubscribe;
      });
      const user = userEvent.setup();
      render(<Account />);
      return user;
    };

    it('asks for confirmation instead of deleting right away', async () => {
      const user = renderWithOrders([order()]);

      await user.click(screen.getByRole('button', { name: 'account.button' }));

      expect(screen.getByText('account.confirmDelete')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'account.cancelButton' })).toHaveFocus();
      expect(deleteOrder).not.toHaveBeenCalled();
    });

    it('closes the confirmation without deleting when Cancel is clicked', async () => {
      const user = renderWithOrders([order()]);

      await user.click(screen.getByRole('button', { name: 'account.button' }));
      await user.click(screen.getByRole('button', { name: 'account.cancelButton' }));

      expect(screen.queryByText('account.confirmDelete')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'account.button' })).toBeInTheDocument();
      expect(deleteOrder).not.toHaveBeenCalled();
    });

    it('calls deleteOrder with the email and order id after confirming', async () => {
      const user = renderWithOrders([order()]);

      await user.click(screen.getByRole('button', { name: 'account.button' }));
      await user.click(screen.getByRole('button', { name: 'account.confirmButton' }));

      expect(deleteOrder).toHaveBeenCalledWith('user@example.com', 'order-1');
    });

    it('disables both buttons and shows a deleting label while the request is pending', async () => {
      let finish!: () => void;
      deleteOrder.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
      const user = renderWithOrders([order()]);

      await user.click(screen.getByRole('button', { name: 'account.button' }));
      await user.click(screen.getByRole('button', { name: 'account.confirmButton' }));

      expect(screen.getByRole('button', { name: 'account.deleting' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'account.cancelButton' })).toBeDisabled();

      await act(async () => finish());

      expect(screen.queryByText('account.confirmDelete')).not.toBeInTheDocument();
    });

    it('shows an error and keeps the confirmation open when deleting fails', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      deleteOrder.mockRejectedValue(new Error('network'));
      const user = renderWithOrders([order()]);

      await user.click(screen.getByRole('button', { name: 'account.button' }));
      await user.click(screen.getByRole('button', { name: 'account.confirmButton' }));

      expect(await screen.findByRole('alert')).toHaveTextContent('account.deleteError');
      expect(screen.getByRole('button', { name: 'account.confirmButton' })).toBeEnabled();
    });

    it('hides the delete error when the confirmation is cancelled', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      deleteOrder.mockRejectedValue(new Error('network'));
      const user = renderWithOrders([order()]);

      await user.click(screen.getByRole('button', { name: 'account.button' }));
      await user.click(screen.getByRole('button', { name: 'account.confirmButton' }));
      await screen.findByRole('alert');
      await user.click(screen.getByRole('button', { name: 'account.cancelButton' }));

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('opens the confirmation only on the card that was clicked', async () => {
      const user = renderWithOrders([order({ orderId: 'order-1' }), order({ orderId: 'order-2' })]);

      const [firstDelete] = screen.getAllByRole('button', { name: 'account.button' });
      await user.click(firstDelete);

      expect(screen.getAllByText('account.confirmDelete')).toHaveLength(1);
      expect(screen.getAllByRole('button', { name: 'account.button' })).toHaveLength(1);
    });
  });
});
