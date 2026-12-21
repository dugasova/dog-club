import { usePageTitle } from '@/hooks/usePageTitle';

import Services from '../components/Services/Services';

export default function ServicesRoute() {
  usePageTitle('pageTitles.services');
  return <Services isPage />;
}
