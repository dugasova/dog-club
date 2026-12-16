import { useTranslation } from 'react-i18next';

import { useConfirmAction } from '@/hooks/useConfirmAction';
import type { Order, OrderItem } from '@/services/orders';
import { formatPrice } from '@/utils/formatPrice';

interface OrderCardProps {
  order: Order;
  onDelete: (orderId: string) => Promise<void>;
}

export default function OrderCard({ order, onDelete }: OrderCardProps) {
  const { t, i18n } = useTranslation();

  const {
    isConfirming,
    isPending: isDeleting,
    hasError: hasDeleteError,
    cancelButtonRef,
    start,
    cancel,
    confirm,
  } = useConfirmAction(() => onDelete(order.orderId));

  const dateFormat = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const orderDate = order.createdAt
    ? dateFormat.format(new Date(order.createdAt.seconds * 1000))
    : t('account.noDate');

  return (
    <div className="order-card">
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
                {t(item.desc)} (x{item.quantity}) - {formatPrice(item.price || 0)}{' '}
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
              onClick={confirm}
              disabled={isDeleting}
            >
              {isDeleting ? t('account.deleting') : t('account.confirmButton')}
            </button>
            <button
              type="button"
              ref={cancelButtonRef}
              className="order-card__cancel-button"
              onClick={cancel}
              disabled={isDeleting}
            >
              {t('account.cancelButton')}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="order-card__delete-button" onClick={start}>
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
}
