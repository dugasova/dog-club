import { usePageTitle } from '@/hooks/usePageTitle';

import Account from '../components/Account/Account';

export default function AccountRoute() {
  usePageTitle('pageTitles.account');
  return <Account />;
}
