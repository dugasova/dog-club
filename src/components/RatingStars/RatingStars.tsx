import './RatingStars.scss';

import { useTranslation } from 'react-i18next';

const DefaultStar = '/icons/strforfeed.svg';

interface RatingStarsProps {
  rating: number;
  max?: number;
  filledIcon?: string;
  emptyIcon?: string;
  className?: string;
}

export default function RatingStars({
  rating,
  max = 5,
  filledIcon = DefaultStar,
  emptyIcon,
  className,
}: RatingStarsProps) {
  const { t } = useTranslation();

  return (
    <p
      className={className ? `rating-stars ${className}` : 'rating-stars'}
      role="img"
      aria-label={t('rating.label', { rating, max })}
    >
      {Array.from({ length: max }, (_, i) => {
        const filled = i < rating;
        const src = filled ? filledIcon : (emptyIcon ?? filledIcon);
        const iconClass = [
          'rating-stars__icon',
          !filled && !emptyIcon && 'rating-stars__icon--faded',
        ]
          .filter(Boolean)
          .join(' ');

        return <img key={i} src={src} alt="" className={iconClass} />;
      })}
    </p>
  );
}
