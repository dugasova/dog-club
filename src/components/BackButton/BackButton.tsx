import './BackButton.scss';

import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

const BackArrow = '/icons/arrow.svg';

export default function BackButton() {
  const { t } = useTranslation();

  const navigate = useNavigate();
  const location = useLocation();
  // opened directly (new tab, shared link): there is no page of ours to go back to
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));

  return (
    <button type="button" className="back-button" onClick={goBack}>
      <img src={BackArrow} alt="" />
      {t('common.back')}
    </button>
  );
}
