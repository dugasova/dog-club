import { usePageTitle } from '@/hooks/usePageTitle';

import SignUp from '../components/SignUp/SignUp';

export default function SignUpRoute() {
  usePageTitle('pageTitles.signup');
  return <SignUp />;
}
