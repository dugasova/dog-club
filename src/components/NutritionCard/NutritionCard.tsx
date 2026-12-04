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

  const handleAddToCart = () => {
    dispatch({ type: 'ADD_ITEM', item: { ...card, name: card.desc } });
  };
  return (
    <li className="nutri-card-item" key={card.code}>
      <p>
        <img className="nutri-card-img" src={card.imgSrc} alt="nutrition card" />
      </p>
      <p className="nutri-card__code">
        {t('nutrition.code')}: {card.code}
      </p>
      <RatingStars rating={card.rating} className="nutri-card__stars" />
      <p className="nutri-card__description">{t(card.desc)}</p>
      <p className="nutri-card__price">{formatPrice(card.price)}</p>
      <button className="nutri-card__btn" onClick={handleAddToCart}>
        {t('nutrition.buy')}
      </button>
    </li>
  );
}
