import './Account.scss';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { useOrders } from '@/components/Account/useOrders';
import { useAuth } from '@/context/useAuth';
import { deleteOrder, type Order, type OrderItem } from '@/services/orders';
import { formatPrice } from '@/utils/formatPrice';

export default function Account() {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteErrorId, setDeleteErrorId] = useState<string | null>(null);

  // only one confirmation is open at a time, so a single ref is enough
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  const { user } = useAuth();
  const { orders, loadError } = useOrders(user?.email);
  const { t, i18n } = useTranslation();

  const dateFormat = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  // the clicked button disappears, so move focus to the safe choice
  useEffect(() => {
    if (confirmingId) cancelButtonRef.current?.focus();
  }, [confirmingId]);

  const handleDeleteOrder = async (orderId: string) => {
    if (!user?.email) return;
    setDeletingId(orderId);
    setDeleteErrorId(null);
    try {
      await deleteOrder(user.email, orderId);
      setConfirmingId(null);
    } catch (e) {
      console.error(e);
      setDeleteErrorId(orderId);
    } finally {
      setDeletingId(null);
    }
  };

  const handleStartConfirm = (orderId: string) => {
    setConfirmingId(orderId);
    setDeleteErrorId(null);
  };

  const handleCancelConfirm = () => {
    setConfirmingId(null);
    setDeleteErrorId(null);
  };

  const renderOrder = (order: Order) => {
    const orderDate = order.createdAt
      ? dateFormat.format(new Date(order.createdAt.seconds * 1000))
      : t('account.noDate');
    const isConfirming = confirmingId === order.orderId;
    const isDeleting = deletingId === order.orderId;
    const hasDeleteError = deleteErrorId === order.orderId;

    return (
      <div key={order.orderId} className="order-card">
        <h2 className="order-card__title">{t('account.orderOf', { date: orderDate })}</h2>
        <p className="order-card__info">
          <strong>{t('account.totalPrice')}:</strong> {formatPrice(order.totalPrice || 0)}
        </p>
        <p className="order-card__info">
          <strong>{t('account.totalItems')}:</strong> {order.totalItems || 0}
        </p>
        <h3 className="order-card__subtitle">{t('account.items')}:</h3>
        <ul className="order-card__items">
          {order.items && order.items.length > 0 ? (
            order.items.map((item: OrderItem, itemIndex: number) => (
              <li key={item.id ?? itemIndex} className="order-card__item-detail">
                <p>
                  {item.desc} (x{item.quantity}) - {formatPrice(item.price || 0)}{' '}
                  {t('account.each')}
                </p>
              </li>
            ))
          ) : (
            <li>{t('account.noItems')}</li>
          )}
        </ul>
        {isConfirming ? (
          <div className="order-card__confirm">
            <p className="order-card__confirm-text">{t('account.confirmDelete')}</p>
            <div className="order-card__confirm-actions">
              <button
                type="button"
                className="order-card__delete-button"
                onClick={() => handleDeleteOrder(order.orderId)}
                disabled={isDeleting}
              >
                {isDeleting ? t('account.deleting') : t('account.confirmButton')}
              </button>
              <button
                type="button"
                ref={cancelButtonRef}
                className="order-card__cancel-button"
                onClick={handleCancelConfirm}
                disabled={isDeleting}
              >
                {t('account.cancelButton')}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="order-card__delete-button"
            onClick={() => handleStartConfirm(order.orderId)}
          >
            {t('account.button')}
          </button>
        )}
        {hasDeleteError && (
          <p role="alert" className="order-card__error">
            {t('account.deleteError')}
          </p>
        )}
      </div>
    );
  };

  // only one of these states is shown at a time
  const renderOrders = () => {
    if (loadError) return <p role="alert">{t('account.loadError')}</p>;
    if (orders === null) return <p role="status">{t('common.loading')}</p>;
    if (orders.length === 0) {
      return (
        <div className="no-orders">
          <p className="no-orders__text">{t('account.noOrders')}</p>
          <Link to="/happy-customer" className="no-orders__link">
            {t('account.shopLink')}
          </Link>
        </div>
      );
    }

    // newest first; orders without a date go to the end

    return orders.map(renderOrder);
  };

  return (
    <div className="account-container">
      <h1 className="account-title">{t('account.title')}</h1>
      <p className="account-subtitle">{t('account.desc')}</p>
      <div className="orders-list">{renderOrders()}</div>
    </div>
  );
}
