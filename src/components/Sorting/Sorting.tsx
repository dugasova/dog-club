import './Sorting.scss';

import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { type SortOption, useNutrition } from '@/context/useNutrition';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { useEscapeKey } from '@/hooks/useEscapeKey';

import { sortingItems } from './sortingItems';

type SortingProps = {
  onClose: () => void;
};

const SortingBtn = '/icons/sortblack.svg';

export default function Sorting({ onClose }: SortingProps) {
  useEscapeKey(onClose);
  const { sortOption, setSortOption } = useNutrition();
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const activeOptionRef = useRef<HTMLButtonElement>(null);
  useDialogFocus(dialogRef, activeOptionRef);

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
        ref={dialogRef}
        tabIndex={-1}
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
