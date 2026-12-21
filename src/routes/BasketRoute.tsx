import { usePageTitle } from '@/hooks/usePageTitle';

import Basket from '../components/Basket/Basket';

export default function BasketRoute() {
  usePageTitle('pageTitles.basket');
  return <Basket />;
}
