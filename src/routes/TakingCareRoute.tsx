import { usePageTitle } from '@/hooks/usePageTitle';

import TakingCareContent from '../components/TakingCare/TakingCareContent';

export default function TakingCareRoute() {
  usePageTitle('pageTitles.takingcare');
  return <TakingCareContent />;
}
