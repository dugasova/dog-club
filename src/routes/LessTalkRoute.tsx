import { usePageTitle } from '@/hooks/usePageTitle';

import LessTalkContent from '../components/LessTalk/LessTalkContent';

export default function LessTalkRoute() {
  usePageTitle('pageTitles.lesstalk');
  return <LessTalkContent />;
}
