import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// "Services — Dog Club"; just "Dog Club" on the home page
export function usePageTitle(titleKey?: string) {
  const { t } = useTranslation();
  const title = titleKey ? `${t(titleKey)} — Dog Club` : 'Dog Club';

  useEffect(() => {
    document.title = title;
  }, [title]);
}
