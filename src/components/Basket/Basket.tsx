import './Basket.scss';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/context/useAuth';
import { useCart } from '@/context/useCart';
import { placeOrder } from '@/services/orders';
import { selectTotalItems, selectTotalPrice } from '@/store/cart/selectors';
import type { CartItem } from '@/types';
import { formatPrice } from '@/utils/formatPrice';

import Modal from '../Modal/Modal';
import EmptyBasket from './EmptyBasket';

const ArrowIcon = '/icons/servicearrow.svg';
const StarIcon = '/icons/strforfeed.svg';
const MAX_RATING = 5;

export default function Basket() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const { user } = useAuth();
  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { state, dispatch } = useCart();

  const handleGoToHome = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const handleGoToPurchases = useCallback(() => {
    navigate('/happy-customer');
  }, [navigate]);

  const handleRemoveItem = useCallback(
    (id: number) => {
      dispatch({ type: 'REMOVE_ITEM', id });
    },
    [dispatch],
  );

  const handleUpdateQuantity = useCallback(
    (id: number, quantity: number) => {
      if (quantity < 1) {
        handleRemoveItem(id);
      } else {
        dispatch({ type: 'UPDATE_QUANTITY', id, quantity });
      }
    },
    [dispatch, handleRemoveItem],
  );

  const handleRemoveAllItems = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, [dispatch]);
  const totalPrice = selectTotalPrice(state);
  const totalItems = selectTotalItems(state);

  const showModal = useCallback((message: string) => {
    setModalMessage(message);
  }, []);

  useEffect(() => {
    if (!redirectTo) return;
    const timer = setTimeout(() => navigate(redirectTo), 3000);
    return () => clearTimeout(timer);
  }, [redirectTo, navigate]);

  useEffect(() => {
    if (modalMessage) {
      const timer = setTimeout(() => {
        setModalMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [modalMessage]);

  const sendOrderToFirebase = useCallback(async () => {
    if (!user) {
      showModal(`${t('basket.modalRedirect')}`);
      setRedirectTo('/login');
      return;
    }

    if (!user.email) {
      showModal(t('basket.modalError'));
      return;
    }

    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      await placeOrder({
        email: user.email,
        userId: user.uid,
        orderId: crypto.randomUUID(),
        items: state.items,
        totalPrice,
        totalItems,
        createdAt: new Date(),
      });

      dispatch({ type: 'CLEAR_CART' });
      showModal(`${t('basket.modalSuccess')}`);
      setRedirectTo('/account');
    } catch (e) {
      console.error('Error adding document: ', e);
      showModal(t('basket.modalError'));
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [user, state.items, totalPrice, totalItems, t, dispatch, showModal]);

  const handleCheckout = useCallback(() => {
    sendOrderToFirebase();
  }, [sendOrderToFirebase]);

  return (
    <div className="basket">
      <div className="basket-container">
        <div className="basket-content">
          {modalMessage && (
            <Modal handleClick={() => setModalMessage(null)}>
              <p>{modalMessage}</p>
            </Modal>
          )}
          {state.items.length === 0 ? (
            <EmptyBasket />
          ) : (
            <>
              <ul className="basket-items-list">
                {state.items.map((item: CartItem) => (
                  <li key={item.id} className="basket-item">
                    <img src={item.imgSrc} alt={item.name} className="basket-item-image" />
                    <div className="basket-item-details">
                      <p className="basket-item-name">{item.name}</p>
                      {item.desc !== item.name && <p>{item.desc}</p>}
                      <p className="basket-item-code">
                        {t('nutrition.code')}: {item.code}
                      </p>
                      <p
                        className="basket-item-rating"
                        role="img"
                        aria-label={t('basket.rating', { rating: item.rating, max: MAX_RATING })}
                      >
                        {Array.from({ length: MAX_RATING }, (_, i) => (
                          <img
                            key={i}
                            src={StarIcon}
                            alt=""
                            className={`basket-item-star${i < item.rating ? '' : ' basket-item-star--empty'}`}
                          />
                        ))}
                      </p>
                      <p className="basket-item-price">{formatPrice(item.price)}</p>
                      <div className="basket-item-quantity-control">
                        <button
                          type="button"
                          aria-label={t('basket.decrease', { name: item.name })}
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span aria-live="polite">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={t('basket.increase', { name: item.name })}
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="remove-item-button"
                    >
                      {t('basket.remove')}
                    </button>
                  </li>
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
                  onClick={handleCheckout}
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
