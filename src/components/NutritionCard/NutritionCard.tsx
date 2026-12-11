import './NutritionCard.scss';

import { useTranslation } from 'react-i18next';

import { useCart } from '@/context/useCart';
import type { CardData } from '@/types';
import { formatPrice } from '@/utils/formatPrice';

import RatingStars from '../RatingStars/RatingStars';

type NutritionCardProps = {
  card: CardData;
};

export default function NutritionCard({ card }: NutritionCardProps) {
  const { t } = useTranslation();

  const { dispatch } = useCart();
  // lets screen readers say which product each "Add to cart" button is for
  const descId = `nutri-card-desc-${card.id}`;

  const handleAddToCart = () => {
    dispatch({ type: 'ADD_ITEM', item: { ...card, name: card.desc } });
  };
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
        {t('nutrition.buy')}
      </button>
    </li>
  );
}
