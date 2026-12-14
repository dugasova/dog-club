import './Basket.scss';

import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useCart } from '@/context/useCart';
import { selectTotalPrice } from '@/store/cart/selectors';
import type { CartItem } from '@/types';
import { formatPrice } from '@/utils/formatPrice';

import Modal from '../Modal/Modal';
import BasketItem from './BasketItem';
import EmptyBasket from './EmptyBasket';
import { useCheckout } from './useCheckout';

const ArrowIcon = '/icons/servicearrow.svg';

export default function Basket() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { state, dispatch } = useCart();
  const { checkout, isSubmitting, modalMessage, closeModal } = useCheckout();

  const totalPrice = selectTotalPrice(state);

  const handleGoToHome = () => {
    navigate('/');
  };

  const handleGoToPurchases = () => {
    navigate('/happy-customer');
  };

  const handleRemoveItem = (id: number) => {
    dispatch({ type: 'REMOVE_ITEM', id });
  };

  const handleUpdateQuantity = (id: number, quantity: number) => {
    if (quantity < 1) {
      handleRemoveItem(id);
    } else {
      dispatch({ type: 'UPDATE_QUANTITY', id, quantity });
    }
  };

  const handleRemoveAllItems = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  return (
    <div className="basket">
      <div className="basket-container">
        <div className="basket-content">
          {modalMessage && (
            <Modal handleClick={closeModal} labelledBy="basket-modal-message">
              <p id="basket-modal-message">{modalMessage}</p>
            </Modal>
          )}
          {state.items.length === 0 ? (
            <EmptyBasket />
          ) : (
            <>
              <ul className="basket-items-list">
                {state.items.map((item: CartItem) => (
                  <BasketItem
                    key={item.id}
                    item={item}
                    onChangeQuantity={handleUpdateQuantity}
                    onRemove={handleRemoveItem}
                  />
                ))}
              </ul>
              <button
                type="button"
                className="remove-item-button btn-remove"
                onClick={handleRemoveAllItems}
              >
                {t('basket.clearCart')}
              </button>
            </>
          )}

          {state.items.length > 0 && (
            <div className="cart-footer">
              <h3 className="cart-footer__price">
                {t('basket.totalPrice')}: {formatPrice(totalPrice)}
              </h3>

              <div className="cart-footer__navigate">
                <button
                  type="button"
                  className="cart-footer__navigate-btn btn-home"
                  onClick={handleGoToHome}
                >
                  <img src={ArrowIcon} alt="" />
                  {t('basket.goToHome')}
                </button>
                <button
                  type="button"
                  onClick={handleGoToPurchases}
                  className="cart-footer__navigate-btn btn-purchases"
                >
                  <img src={ArrowIcon} alt="" />
                  {t('basket.goToPurchases')}
                </button>
                <button
                  type="button"
                  className="checkout-btn"
                  onClick={checkout}
                  disabled={isSubmitting}
                >
                  {t('basket.checkout')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
