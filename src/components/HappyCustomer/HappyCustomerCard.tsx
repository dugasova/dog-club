import BoneWhite from '@/assets/dogs/bonewhite.svg';
import BoneYellow from '@/assets/dogs/boneyellow.svg';

import RatingStars from '../RatingStars/RatingStars';

type HappyCustomerProps = {
  id: number;
  name: string;
  comment: string;
  img: string;
  rating: number;
};

export default function HappyCustomerCard({ img, name, comment, rating }: HappyCustomerProps) {
  return (
    <li className="happy-customer__item">
      <p className="happy-customer__photo">
        <img className="happy-customer__img" src={img} alt={name} />
      </p>
      <div className="happy-customer__info">
        <h3 className="happy-customer__name">{name}</h3>
        <p className="happy-customer__comment">{comment}</p>
        <RatingStars
          rating={rating}
          filledIcon={BoneYellow}
          emptyIcon={BoneWhite}
          className="happy-customer__rating"
        />
      </div>
    </li>
  );
}
