import './ServiceSlider.scss';

import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ServiceItem {
  id: number;
  title: string;
  src: string;
  description: string;
}

interface Props {
  items: ServiceItem[];
  onCardClick: (item: ServiceItem) => void;
}

export default function ServiceSlider({ items, onCardClick }: Props) {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (!trackRef.current) return;
    const { scrollLeft, clientWidth } = trackRef.current;
    setActiveIndex(Math.round(scrollLeft / clientWidth));
  };

  const goTo = (index: number) => {
    if (!trackRef.current) return;
    trackRef.current.scrollTo({ left: index * trackRef.current.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="service-slider">
      <div
        className="service-slider__track"
        aria-label={t('services.slides')}
        ref={trackRef}
        onScroll={handleScroll}
      >
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            className="service-slider__card"
            onClick={() => onCardClick(item)}
          >
            <img className="service-slider__image" src={item.src} alt="" />
            <h3 className="service-slider__title">
              {t(`serviceItems.${item.title.toLowerCase()}.title`)}
            </h3>
          </button>
        ))}
      </div>

      <div className="service-slider__dots" role="group" aria-label={t('services.slides')}>
        {items.map((item, i) => (
          <button
            type="button"
            key={item.id}
            aria-current={i === activeIndex ? 'true' : undefined}
            aria-label={t('services.slide', { number: i + 1, total: items.length })}
            className={`service-slider__dot${i === activeIndex ? ' service-slider__dot--active' : ''}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}
