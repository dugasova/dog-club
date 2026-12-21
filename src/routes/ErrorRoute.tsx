import { usePageTitle } from '@/hooks/usePageTitle';

import Error from '../components/Error/Error';

export default function ErrorRoute() {
  usePageTitle('pageTitles.notFound');
  return <Error />;
}
