import { usePageTitle } from '@/hooks/usePageTitle';

import NutritionPets from '../components/NutritionPets/NutritionPets';
import { NutritionProvider } from '../context/NutritionContext';

export default function Nutrition() {
  usePageTitle('pageTitles.nutrition');
  return (
    <NutritionProvider>
      <NutritionPets />
    </NutritionProvider>
  );
}
