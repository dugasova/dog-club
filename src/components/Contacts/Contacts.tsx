import './Contacts.scss';

import { useTranslation } from 'react-i18next';

import ExpertsForm from '../Experts/ExpertsForm';

const emailIcon = '/icons/email.svg';
const phoneIcon = '/icons/phone.svg';
const facebookIcon = '/icons/facebook.svg';
const instagramIcon = '/icons/instagram.svg';

export default function Contacts() {
  const { t } = useTranslation();

  return (
    <section className="contacts">
      <div className="contacts__container">
        <header className="contacts__header">
          <h1 className="contacts__title">{t('contacts.title')}</h1>
          <p className="contacts__description">{t('contacts.description')}</p>
        </header>

        <div className="contacts__info-social">
          <div className="contacts__info">
            <h3 className="contacts__subtitle">{t('contacts.infoTitle')}</h3>
            <address className="contacts__address">
              <div className="contacts__item">
                <img src={phoneIcon} className="contacts__icon" alt="" />
                <a href="tel:+1234567890" className="contacts__link">
                  +1 (234) 567-890
                </a>
              </div>
              <div className="contacts__item">
                <img src={emailIcon} alt="" className="contacts__icon" />
                <a href="mailto:info@dogclub.com" className="contacts__link">
                  info@dogclub.com
                </a>
              </div>
              <div className="contacts__item">
                <p>{t('contacts.address')}</p>
              </div>
            </address>
          </div>

          <div className="contacts__social">
            <h3 className="contacts__subtitle">{t('contacts.followTitle')}</h3>
            <div className="contacts__social-links">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                <img src={facebookIcon} alt="Facebook" className="contacts__social-icon" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                <img src={instagramIcon} alt="Instagram" className="contacts__social-icon" />
              </a>
            </div>
          </div>
        </div>
        <div className="contacts__form-wrapper">
          <ExpertsForm submitLabel={t('experts.form.submit')} />
        </div>
      </div>
    </section>
  );
}
