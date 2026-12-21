import { usePageTitle } from '@/hooks/usePageTitle';

import Login from '../components/Login/Login';

export default function LoginRoute() {
  usePageTitle('pageTitles.login');
  return <Login />;
}
