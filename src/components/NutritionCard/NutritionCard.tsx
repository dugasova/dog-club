import './NutritionCard.scss';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCart } from '@/context/useCart';
import type { CardData } from '@/types';
import { formatPrice } from '@/utils/formatPrice';

import RatingStars from '../RatingStars/RatingStars';

type NutritionCardProps = {
  card: CardData;
};

// how long the button says "Added" after a click
const ADDED_FEEDBACK_MS = 2000;

export default function NutritionCard({ card }: NutritionCardProps) {
  const { t } = useTranslation();

  const { dispatch } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  // lets screen readers say which product each "Add to cart" button is for
  const descId = `nutri-card-desc-${card.id}`;

  const handleAddToCart = () => {
    dispatch({ type: 'ADD_ITEM', item: { ...card, name: card.desc } });
    setIsAdded(true);
  };

  // put the normal label back after a moment; the cleanup stops the timer if the card unmounts
  useEffect(() => {
    if (!isAdded) return;
    const timerId = setTimeout(() => setIsAdded(false), ADDED_FEEDBACK_MS);
    return () => clearTimeout(timerId);
  }, [isAdded]);

  return (
    <li className="nutri-card-item">
      <img className="nutri-card-img" src={card.imgSrc} alt="" />
      <p className="nutri-card__code">
        {t('nutrition.code')}: {card.code}
      </p>
      <RatingStars rating={card.rating} className="nutri-card__stars" />
      <p id={descId} className="nutri-card__description">
        {card.desc}
      </p>
      <p className="nutri-card__price">{formatPrice(card.price)}</p>
      <button
        className="nutri-card__btn"
        aria-describedby={descId}
        type="button"
        onClick={handleAddToCart}
      >
        {/* both labels share one grid cell, so the button keeps the width of the longer one */}
        <span className="nutri-card__btn-label" aria-hidden={isAdded}>
          {t('nutrition.buy')}
        </span>
        <span className="nutri-card__btn-label" aria-hidden={!isAdded}>
          {t('nutrition.added')}
        </span>
      </button>
      <span role="status" className="visually-hidden">
        {isAdded ? t('nutrition.addedStatus', { name: card.desc }) : ''}
      </span>
    </li>
  );
}
