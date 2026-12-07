import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/context/useAuth';
import { useCart } from '@/context/useCart';
import { placeOrder } from '@/services/orders';
import { selectTotalItems, selectTotalPrice } from '@/store/cart/selectors';

type Redirect = { to: string; state?: { from: string } };

export function useCheckout() {
  const { user } = useAuth();
  const { state, dispatch } = useCart();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [redirectTo, setRedirectTo] = useState<Redirect | null>(null);
  const submittingRef = useRef(false);

  const totalPrice = selectTotalPrice(state);
  const totalItems = selectTotalItems(state);

  const showModal = useCallback((message: string) => {
    setModalMessage(message);
  }, []);

  const closeModal = useCallback(() => setModalMessage(null), []);

  useEffect(() => {
    if (!modalMessage) return;
    const timer = setTimeout(() => setModalMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [modalMessage]);

  useEffect(() => {
    if (!redirectTo) return;
    const timer = setTimeout(() => navigate(redirectTo.to, { state: redirectTo.state }), 3000);
    return () => clearTimeout(timer);
  }, [redirectTo, navigate]);

  const checkout = useCallback(async () => {
    if (!user) {
      showModal(t('basket.modalRedirect'));
      setRedirectTo({ to: '/login', state: { from: '/basket' } });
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
      showModal(t('basket.modalSuccess'));
      setRedirectTo({ to: '/account' });
    } catch (e) {
      console.error('Error adding document: ', e);
      showModal(t('basket.modalError'));
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [user, state.items, totalPrice, totalItems, t, dispatch, showModal]);

  return { checkout, isSubmitting, modalMessage, closeModal };
}
