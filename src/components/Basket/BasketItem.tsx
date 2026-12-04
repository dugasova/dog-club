import { useTranslation } from 'react-i18next';

import type { CartItem } from '@/types';
import { formatPrice } from '@/utils/formatPrice';

import RatingStars from '../RatingStars/RatingStars';

interface BasketItemProps {
  item: CartItem;
  onChangeQuantity: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
}

export default function BasketItem({ item, onChangeQuantity, onRemove }: BasketItemProps) {
  const { t } = useTranslation();
  return (
    <li className="basket-item">
      <img src={item.imgSrc} alt={item.name} className="basket-item-image" />
      <div className="basket-item-details">
        <p className="basket-item-name">{item.name}</p>
        {item.desc !== item.name && <p>{item.desc}</p>}
        <p className="basket-item-code">
          {t('nutrition.code')}: {item.code}
        </p>
        <RatingStars rating={item.rating} className="basket-item-rating" />
        <p className="basket-item-price">{formatPrice(item.price)}</p>
        <div className="basket-item-quantity-control">
          <button
            type="button"
            aria-label={t('basket.decrease', { name: item.name })}
            onClick={() => onChangeQuantity(item.id, item.quantity - 1)}
          >
            -
          </button>
          <span aria-live="polite">{item.quantity}</span>
          <button
            type="button"
            aria-label={t('basket.increase', { name: item.name })}
            onClick={() => onChangeQuantity(item.id, item.quantity + 1)}
          >
            +
          </button>
        </div>
      </div>
      <button type="button" onClick={() => onRemove(item.id)} className="remove-item-button">
        {t('basket.remove')}
      </button>
    </li>
  );
}
