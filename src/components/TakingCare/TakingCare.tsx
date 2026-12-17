import './TakingCare.scss';

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import Dachshund from '@/assets/dogs/dachshund.png';
import Dog from '@/assets/dogs/dog.png';
import Husky from '@/assets/dogs/husky.jpg';
import PinkPrint from '@/assets/dogs/pinkprint.svg';
import PurplePrint from '@/assets/dogs/purpleprint.svg';
import Poodle from '@/assets/dogs/whitepoodle.png';
import YellowPrint from '@/assets/dogs/yellow-print.svg';
const Arrow = '/icons/arrow.svg';

export default function TakingCare() {
  const { t } = useTranslation();
  return (
    <div className="takingcare">
      <div className="container">
        <section className="takingcare-content">
          <div className="takingcare-content-text">
            <div>
              <img className="takingcare-content_arrow" src={Arrow} alt="" />
            </div>
            <h1 className="takingcare-content_title">{t('takingcare.title')}</h1>
            <p className="takingcare-content_description">{t('takingcare.description')}</p>
            <Link to="/takingcare" className="btn">
              {t('takingcare.button')}
            </Link>
            <div>
              <img className="takingcare-content_dog" src={Husky} alt="" />
            </div>
          </div>
          <div className="takingcare-content-images">
            <div className="takingcare-images">
              <div>
                <img className="takingcare-images_dog" src={Dog} alt="" />
              </div>
              <div>
                <img className="takingcare-images_poodle" src={Poodle} alt="" />
              </div>
              <div>
                <img className="takingcare-images_yellowprint" src={YellowPrint} alt="" />
              </div>
              <div>
                <img className="takingcare-images_dachshund" src={Dachshund} alt="" />
              </div>
              <div>
                <img className="takingcare-images_pinkprint" src={PinkPrint} alt="" />
              </div>
              <div>
                <img className="takingcare-images_purpleprint" src={PurplePrint} alt="" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
