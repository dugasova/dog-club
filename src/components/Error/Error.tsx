import './Error.scss';

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function Error() {
  const { t } = useTranslation();
  return (
    <div className="error-container">
      <h1 className="error-title">{t('notFound.title')}</h1>
      <p className="error-text">{t('notFound.text')}</p>
      <Link to="/" className="error-home btn">
        {t('notFound.home')}
      </Link>
    </div>
  );
}
