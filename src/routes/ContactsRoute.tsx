import { usePageTitle } from '@/hooks/usePageTitle';

import Contacts from '../components/Contacts/Contacts';

export default function ContactsRoute() {
  usePageTitle('pageTitles.contact');
  return <Contacts />;
}
