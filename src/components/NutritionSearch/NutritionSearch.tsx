import './NutritionSearch.scss';

import React from 'react';
import { useTranslation } from 'react-i18next';

interface NutritionSearchProps {
  search: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function NutritionSearch({ search, onSearchChange }: NutritionSearchProps) {
  const { t } = useTranslation();
  return (
    <input
      id="search"
      type="search"
      className="nutrition-search"
      placeholder={t('nutrition.placeholder')}
      aria-label={t('nutrition.searchLabel')}
      value={search}
      onChange={onSearchChange}
    />
  );
}
