import './Sorting.scss';

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { type SortOption, useNutrition } from '@/context/useNutrition';
import { useEscapeKey } from '@/hooks/useEscapeKey';

type SortingProps = {
  onClose: () => void;
};

const SortingBtn = '/icons/sortblack.svg';

const sortingItems: SortOption[] = [
  'Popularity',
  'Cheaper first',
  'More expensive first',
  'By name',
  'New ones first',
];

export default function Sorting({ onClose }: SortingProps) {
  useEscapeKey(onClose);
  const { sortOption, setSortOption } = useNutrition();
  const { t } = useTranslation();
  const activeOptionRef = useRef<HTMLButtonElement>(null);

  // start keyboard users on the option that is already selected
  useEffect(() => {
    activeOptionRef.current?.focus();
  }, []);

  const handleSortItemClick = (item: SortOption) => {
    setSortOption(item);
    onClose();
  };

  return (
    <div
      className="sorting"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sorting-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sorting-title"
      >
        <h2 id="sorting-title" className="sorting-title">
          {t('sorting.title')}
        </h2>
        <ul className="sorting-list">
          {sortingItems.map((item) => {
            const isActive = item === sortOption;
            return (
              <li key={item} className={`sorting-item ${isActive ? 'sorting-item--active' : ''}`}>
                <button
                  type="button"
                  ref={isActive ? activeOptionRef : undefined}
                  className="sorting__btn"
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => handleSortItemClick(item)}
                >
                  {t(`sorting.options.${item}`)}
                  <img src={SortingBtn} alt="" className="sorting__img" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
