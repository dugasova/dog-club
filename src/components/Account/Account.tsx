import './Account.scss';

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { useAuth } from '@/context/useAuth';
import { deleteOrder } from '@/services/orders';

import OrderCard from './OrderCard';
import { useOrders } from './useOrders';

export default function Account() {
  const { user } = useAuth();
  const email = user?.email;
  const { orders, loadError } = useOrders(email);
  const { t } = useTranslation();

  // errors are not caught here: OrderCard needs the rejection to show its message
  const handleDelete = async (orderId: string) => {
    if (email) await deleteOrder(email, orderId);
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

    return orders.map((order) => (
      <OrderCard key={order.orderId} order={order} onDelete={handleDelete} />
    ));
  };

  return (
    <div className="account-container">
      <h1 className="account-title">{t('account.title')}</h1>
      <p className="account-subtitle">{t('account.desc')}</p>
      <div className="orders-list">{renderOrders()}</div>
    </div>
  );
}
