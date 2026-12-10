import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { NewOrder, Order } from './orders';
import { deleteOrder, placeOrder, subscribeToOrders } from './orders';

const {
  mockDoc,
  mockOnSnapshot,
  mockRunTransaction,
  mockSetDoc,
  mockArrayUnion,
  mockUnsubscribe,
  mockTx,
} = vi.hoisted(() => ({
  mockDoc: vi.fn(),
  mockOnSnapshot: vi.fn(),
  mockRunTransaction: vi.fn(),
  mockArrayUnion: vi.fn(),
  mockUnsubscribe: vi.fn(),
  mockSetDoc: vi.fn(),
  // fake transaction handed to the runTransaction callback
  mockTx: { get: vi.fn(), update: vi.fn() },
}));

vi.mock('firebase/firestore', () => ({
  doc: mockDoc,
  onSnapshot: mockOnSnapshot,
  runTransaction: mockRunTransaction,
  arrayUnion: mockArrayUnion,
  setDoc: mockSetDoc,
}));

vi.mock('../firestore', () => ({ db: {} }));

const docRef = { id: 'mock-doc-ref' };

const order = (overrides: Partial<Order> = {}): Order => ({
  orderId: 'order-1',
  createdAt: { seconds: 1000, nanoseconds: 0 },
  email: 'user@example.com',
  items: [],
  totalPrice: 20,
  totalItems: 2,
  userId: 'user-1',
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  mockDoc.mockReturnValue(docRef);
  mockRunTransaction.mockImplementation(
    (_db: unknown, updateFn: (tx: typeof mockTx) => Promise<unknown>) => updateFn(mockTx),
  );
  mockArrayUnion.mockImplementation((data: unknown) => ({ __arrayUnion: data }));
  mockOnSnapshot.mockImplementation(() => mockUnsubscribe);
});

describe('placeOrder', () => {
  const newOrder: NewOrder = {
    email: 'user@example.com',
    userId: 'user-1',
    orderId: 'user-1',
    items: [],
    totalPrice: 30,
    totalItems: 3,
    createdAt: new Date('2024-01-01'),
  };
  it('writes to the correct Firestore document path', async () => {
    await placeOrder(newOrder);

    expect(mockDoc).toHaveBeenCalledWith({}, 'users', 'user@example.com');
  });

  it('saves the order using arrayUnion and merge so the document is created if missing', async () => {
    await placeOrder(newOrder);

    expect(mockArrayUnion).toHaveBeenCalledWith(newOrder);
    expect(mockSetDoc).toHaveBeenCalledWith(
      docRef,
      { savedFood: { __arrayUnion: newOrder } },
      { merge: true },
    );
  });

  it('returns the promise from setDoc', () => {
    const result = placeOrder(newOrder);

    expect(result).toBe(mockSetDoc.mock.results[0].value);
  });
});

describe('subscribeToOrders', () => {
  it('subscribes to the correct Firestore document path', () => {
    subscribeToOrders('user@example.com', vi.fn(), vi.fn());

    expect(mockDoc).toHaveBeenCalledWith({}, 'users', 'user@example.com');
    expect(mockOnSnapshot).toHaveBeenCalledWith(docRef, expect.any(Function), expect.any(Function));
  });

  it('passes onError to onSnapshot so listener errors reach the caller', () => {
    const onError = vi.fn();
    subscribeToOrders('user@example.com', vi.fn(), onError);

    const errorCb = mockOnSnapshot.mock.calls[0][2] as (e: Error) => void;
    const error = new Error('permission-denied');
    errorCb(error);

    expect(onError).toHaveBeenCalledWith(error);
  });

  it('calls onChange with savedFood orders when the snapshot contains data', () => {
    const onChange = vi.fn();
    const orders = [order({ orderId: 'order-1' }), order({ orderId: 'order-2' })];
    subscribeToOrders('user@example.com', onChange, vi.fn());

    const snapshotCb = mockOnSnapshot.mock.calls[0][1] as (s: unknown) => void;
    snapshotCb({ data: () => ({ savedFood: orders }) });

    expect(onChange).toHaveBeenCalledWith(orders);
  });

  it('calls onChange with an empty array when savedFood is missing', () => {
    const onChange = vi.fn();
    subscribeToOrders('user@example.com', onChange, vi.fn());

    const snapshotCb = mockOnSnapshot.mock.calls[0][1] as (s: unknown) => void;
    snapshotCb({ data: () => ({}) });

    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('returns the unsubscribe function from onSnapshot', () => {
    const unsubscribe = subscribeToOrders('user@example.com', vi.fn(), vi.fn());

    expect(unsubscribe).toBe(mockUnsubscribe);
  });
});

describe('deleteOrder', () => {
  // what Firestore holds at the moment the transaction reads the document
  const storedOrders = (orders: Order[] | undefined) =>
    mockTx.get.mockResolvedValue({
      data: () => (orders === undefined ? undefined : { savedFood: orders }),
    });

  it('runs a transaction on the user document', async () => {
    storedOrders([order()]);

    await deleteOrder('user@example.com', 'order-1');

    expect(mockRunTransaction).toHaveBeenCalledWith({}, expect.any(Function));
    expect(mockDoc).toHaveBeenCalledWith({}, 'users', 'user@example.com');
    expect(mockTx.get).toHaveBeenCalledWith(docRef);
  });

  it('removes only the target order and keeps the rest', async () => {
    const keep = order({ orderId: 'keep' });
    const remove = order({ orderId: 'remove' });
    storedOrders([keep, remove]);

    await deleteOrder('user@example.com', 'remove');

    expect(mockTx.update).toHaveBeenCalledWith(docRef, { savedFood: [keep] });
  });

  it('keeps an order that was added elsewhere after the page loaded', async () => {
    // the page only knew about "remove"; "fromOtherTab" exists only in Firestore
    const remove = order({ orderId: 'remove' });
    const fromOtherTab = order({ orderId: 'fromOtherTab' });
    storedOrders([remove, fromOtherTab]);

    await deleteOrder('user@example.com', 'remove');

    expect(mockTx.update).toHaveBeenCalledWith(docRef, { savedFood: [fromOtherTab] });
  });

  it('saves an empty array when deleting the only order', async () => {
    storedOrders([order()]);

    await deleteOrder('user@example.com', 'order-1');

    expect(mockTx.update).toHaveBeenCalledWith(docRef, { savedFood: [] });
  });

  it('saves an empty array when the document has no orders', async () => {
    storedOrders(undefined);

    await deleteOrder('user@example.com', 'order-1');

    expect(mockTx.update).toHaveBeenCalledWith(docRef, { savedFood: [] });
  });

  it('rejects when the transaction fails', async () => {
    mockRunTransaction.mockRejectedValueOnce(new Error('network'));

    await expect(deleteOrder('user@example.com', 'order-1')).rejects.toThrow('network');
  });
});
