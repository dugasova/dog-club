import './NutritionPets.scss';

import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useNutrition } from '@/context/useNutrition';
import { searchCards } from '@/utils/searchCards';

import NutritionCard from '../NutritionCard/NutritionCard';
import NutritionSearch from '../NutritionSearch/NutritionSearch';
import Sorting from '../Sorting/Sorting';
import { sortingItems } from '../Sorting/sortingItems';

const SortingArrow = '/icons/sorting-arrow.svg';
// cards shown at first and added by each "Show more"; a multiple of the 4-column grid
const PAGE_SIZE = 8;

export default function NutritionPets() {
  const sortButtonRef = useRef<HTMLButtonElement>(null);
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { cardsData, sortOption, setSortOption } = useNutrition();
  const { t } = useTranslation();

  const translatedCards = useMemo(
    () =>
      cardsData.map((card) => ({
        ...card,
        desc: t(card.desc),
      })),
    [cardsData, t],
  );

  // derived on every change, so it can never be out of sync with the query or the language
  const searchList = useMemo(() => searchCards(translatedCards, search), [translatedCards, search]);

  const handleShowMore = () => setDisplayCount((prev) => prev + PAGE_SIZE);
  const handleShowLess = () => setDisplayCount((prev) => Math.max(PAGE_SIZE, prev - PAGE_SIZE));
  const visibleCards = searchList.slice(0, displayCount);

  const openSort = () => setIsSortOpen(true);

  // the dialog is about to disappear, so give focus back to the button that opened it
  const closeSort = () => {
    setIsSortOpen(false);
    sortButtonRef.current?.focus();
  };

  // a new query starts from the first page again
  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setDisplayCount(PAGE_SIZE);
  };

  return (
    <div className="nutri">
      <div className="container">
        <h1 className="nutri-title">{t('nutrition.pageTitle')}</h1>
        <div className="nutri-sort">
          <NutritionSearch search={search} onSearchChange={handleSearchChange} />
          <button
            type="button"
            ref={sortButtonRef}
            className="nutri-sorting__btn"
            onClick={openSort}
            aria-label={t('sorting.title')}
            aria-haspopup="dialog"
            aria-expanded={isSortOpen}
          >
            <img className="nutri-sorting__arrow" src={SortingArrow} alt="" />
          </button>
          <p className="nutri-sorting__description">{t(`sorting.options.${sortOption}`)}</p>
          {/* tablet and up: every option is visible at once; the button and dialog above are for phones */}
          <div className="nutri-sorting-bar">
            <span id="nutri-sorting-label" className="nutri-sorting-bar__label">
              {t('sorting.title')}:
            </span>
            <div
              className="nutri-sorting-bar__group"
              role="group"
              aria-labelledby="nutri-sorting-label"
            >
              {sortingItems.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`nutri-sorting-bar__option${item === sortOption ? ' nutri-sorting-bar__option--active' : ''}`}
                  aria-pressed={item === sortOption}
                  onClick={() => setSortOption(item)}
                >
                  {t(`sorting.options.${item}`)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="nutri-card">
          {searchList.length === 0 && search.length > 0 ? (
            <p className="nutri-card__not-found">
              {t('nutrition.notFound', { query: search.trim() })}
            </p>
          ) : (
            <ul className="nutri-card-list">
              {visibleCards.map((card) => (
                <NutritionCard card={card} key={card.id} />
              ))}
            </ul>
          )}
          <div className="nutri-display-buttons">
            {displayCount < searchList.length && (
              <button className="nutri-button" onClick={handleShowMore}>
                {t('nutrition.more')}
              </button>
            )}
            {displayCount > PAGE_SIZE && (
              <button className="nutri-button" onClick={handleShowLess}>
                {t('nutrition.less')}
              </button>
            )}
          </div>
          {isSortOpen && <Sorting onClose={closeSort} />}
        </div>
      </div>
    </div>
  );
}
