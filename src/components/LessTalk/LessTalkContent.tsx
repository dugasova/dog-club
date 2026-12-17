import './LessTalkContent.scss';

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import Dog from '@/assets/dogs/shetland.png';

import BackButton from '../BackButton/BackButton';

const Pow = '/dogs/paw.svg';

export default function LessTalkContent() {
  const { t } = useTranslation();

  return (
    <div className="lesstalk-page">
      <div className="container">
        {/* back arrow */}
        <BackButton />

        {/* hero */}
        <header className="lesstalk-page__hero">
          {/* title and intro stay together in one column, the dog goes beside them */}
          <div className="lesstalk-page__text">
            <h1 className="lesstalk-page__title">{t('lesstalk.title')}</h1>
            <p className="lesstalk-page__intro">{t('lesstalk.intro')}</p>
          </div>

          {/* decorative icons from homepage */}
          <div className="lesstalk-page__decor">
            <div className="decor-circle1">
              <div className="decor-circle2">
                <img src={Dog} alt="" />
              </div>
              <div className="decor-pow_left">
                <img src={Pow} alt="" />
              </div>
              <div className="decor-pow_top">
                <img src={Pow} alt="" />
              </div>
              <div className="decor-pow_right">
                <img src={Pow} alt="" />
              </div>
            </div>
          </div>
        </header>

        {/* main content */}
        <article className="lesstalk-page__body">
          <section>
            <h2>{t('lesstalk.section1.title')}</h2>
            <p>{t('lesstalk.section1.text')}</p>
          </section>

          <section>
            <h2>{t('lesstalk.section2.title')}</h2>
            <p>{t('lesstalk.section2.text')}</p>
          </section>
        </article>
        <Link to="/contact" className="lesstalk-page__cta btn">
          {t('lesstalk.cta')}
        </Link>
      </div>
    </div>
  );
}
