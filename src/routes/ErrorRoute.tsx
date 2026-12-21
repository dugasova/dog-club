import { usePageTitle } from '@/hooks/usePageTitle';

import Error from '../components/Error/Error';

export default function EroorRoute() {
  usePageTitle('pageTitles.notFound');
  return <Error />;
}
