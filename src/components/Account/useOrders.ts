import { useEffect, useMemo, useState } from 'react';

import { type Order, subscribeToOrders } from '@/services/orders';

export function useOrders(email: string | null | undefined) {
  // null while the first snapshot hasn't arrived yet
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!email) return;
    return subscribeToOrders(email, setOrders, () => setLoadError(true));
  }, [email]);

  // newest first; orders without a date go to the end
  const sortedOrders = useMemo(
    () =>
      orders
        ? [...orders].sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))
        : null,
    [orders],
  );

  return { orders: sortedOrders, loadError };
}
