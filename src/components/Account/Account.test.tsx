import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Order } from '@/services/orders';

import Account from './Account';

const { subscribeToOrders, deleteOrder } = vi.hoisted(() => ({
  subscribeToOrders: vi.fn(),
  deleteOrder: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    // keep interpolation visible so tests can see which date was used
    t: (key: string, options?: { date?: string }) =>
      options?.date ? `${key}: ${options.date}` : key,
    i18n: { language },
  }),
}));

vi.mock('@/context/useAuth', () => ({
  useAuth: () => ({ user: authUser }),
}));

vi.mock('@/services/orders', () => ({ subscribeToOrders, deleteOrder }));

let authUser: { email: string; uid: string } | null = null;
let language = 'en';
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

const renderAccount = () =>
  render(
    <MemoryRouter>
      <Account />
    </MemoryRouter>,
  );

// same formatter the component uses, so the expectation doesn't depend on the test machine
const formatDate = (seconds: number, locale = 'en') =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(seconds * 1000),
  );

beforeEach(() => {
  vi.clearAllMocks();
  authUser = null;
  language = 'en';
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

    renderAccount();

    expect(screen.getByRole('heading', { name: 'account.title' })).toBeInTheDocument();
    expect(screen.getByText('account.noOrders')).toBeInTheDocument();
  });

  it('does not subscribe when the user has no email', () => {
    authUser = null;

    renderAccount();

    expect(subscribeToOrders).not.toHaveBeenCalled();
  });

  it('subscribes using the user email on mount', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };

    renderAccount();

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

    renderAccount();

    expect(
      screen.getByRole('heading', { level: 2, name: `account.orderOf: ${formatDate(1700000000)}` }),
    ).toBeInTheDocument();
    expect(screen.getByText(/\$20\.00/)).toBeInTheDocument();
    expect(screen.getByText(/account\.totalItems/)).toBeInTheDocument();
  });

  it('renders item details within an order', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order()]);
      return mockUnsubscribe;
    });

    renderAccount();

    expect(screen.getByText('Chicken kibble (x2) - $10.00 account.each')).toBeInTheDocument();
  });

  it('shows "No items found" when an order has an empty items list', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order({ items: [] })]);
      return mockUnsubscribe;
    });

    renderAccount();

    expect(screen.getByText('account.noItems')).toBeInTheDocument();
  });

  it('unsubscribes from orders when the component unmounts', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };

    const { unmount } = renderAccount();
    unmount();

    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
  });

  it('renders multiple order cards when multiple orders arrive', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order({ orderId: 'order-1' }), order({ orderId: 'order-2' })]);
      return mockUnsubscribe;
    });

    renderAccount();

    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
  });

  it('updates the order list when the subscription delivers new data', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    let capturedCallback: (o: Order[]) => void;
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      capturedCallback = cb;
      return mockUnsubscribe;
    });

    renderAccount();

    act(() => capturedCallback([]));
    expect(screen.getByText('account.noOrders')).toBeInTheDocument();

    act(() => capturedCallback([order()]));

    expect(screen.queryByText('account.noOrders')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('shows a loading status until the first snapshot arrives', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };

    renderAccount();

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

    renderAccount();
    act(() => capturedOnError(new Error('permission-denied')));

    expect(screen.getByRole('alert')).toHaveTextContent('account.loadError');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('links to the shop when there are no orders', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([]);
      return mockUnsubscribe;
    });

    renderAccount();

    expect(screen.getByRole('link', { name: 'account.shopLink' })).toHaveAttribute(
      'href',
      '/happy-customer',
    );
  });

  it('shows the newest order first and orders without a date last', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    const noDate = order({
      orderId: 'no-date',
      createdAt: undefined as unknown as Order['createdAt'],
    });
    const oldest = order({ orderId: 'oldest', createdAt: { seconds: 1000, nanoseconds: 0 } });
    const newest = order({ orderId: 'newest', createdAt: { seconds: 3000, nanoseconds: 0 } });
    const middle = order({ orderId: 'middle', createdAt: { seconds: 2000, nanoseconds: 0 } });
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([noDate, oldest, newest, middle]);
      return mockUnsubscribe;
    });

    renderAccount();

    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual([
      `account.orderOf: ${formatDate(3000)}`,
      `account.orderOf: ${formatDate(2000)}`,
      `account.orderOf: ${formatDate(1000)}`,
      'account.orderOf: account.noDate',
    ]);
  });

  it('does not repeat the user email in the order card', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order()]);
      return mockUnsubscribe;
    });

    renderAccount();

    expect(screen.queryByText(/user@example\.com/)).not.toBeInTheDocument();
  });

  it('formats the order date in the site language', () => {
    language = 'uk';
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order()]);
      return mockUnsubscribe;
    });

    renderAccount();

    const ukDate = formatDate(1700000000, 'uk');
    // guard: the test is only meaningful if the two locales really differ
    expect(ukDate).not.toBe(formatDate(1700000000, 'en'));
    expect(
      screen.getByRole('heading', { level: 2, name: `account.orderOf: ${ukDate}` }),
    ).toBeInTheDocument();
  });

  it('uses a heading hierarchy without skipped levels', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
      cb([order()]);
      return mockUnsubscribe;
    });

    renderAccount();

    expect(screen.getByRole('heading', { level: 1, name: 'account.title' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'account.items:' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 4 })).not.toBeInTheDocument();
  });

  it('shows only the load error, without the empty state or the list', () => {
    authUser = { email: 'user@example.com', uid: 'user-1' };
    subscribeToOrders.mockImplementation(
      (_email: string, cb: (o: Order[]) => void, onError: (e: Error) => void) => {
        cb([order()]);
        onError(new Error('permission-denied'));
        return mockUnsubscribe;
      },
    );

    renderAccount();

    expect(screen.getByRole('alert')).toHaveTextContent('account.loadError');
    expect(screen.queryByText('account.noOrders')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  describe('deleting an order', () => {
    const renderWithOrders = (orders: Order[]) => {
      authUser = { email: 'user@example.com', uid: 'user-1' };
      subscribeToOrders.mockImplementation((_email: string, cb: (o: Order[]) => void) => {
        cb(orders);
        return mockUnsubscribe;
      });
      const user = userEvent.setup();
      renderAccount();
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

    it('shows the delete error only on the card that failed', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      deleteOrder.mockRejectedValue(new Error('network'));
      const user = renderWithOrders([order({ orderId: 'order-1' }), order({ orderId: 'order-2' })]);

      const [firstDelete] = screen.getAllByRole('button', { name: 'account.button' });
      await user.click(firstDelete);
      await user.click(screen.getByRole('button', { name: 'account.confirmButton' }));

      expect(await screen.findAllByRole('alert')).toHaveLength(1);
      expect(deleteOrder).toHaveBeenCalledWith('user@example.com', 'order-1');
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
