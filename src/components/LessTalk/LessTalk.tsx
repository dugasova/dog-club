import './LessTalk.scss';

import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import Bowl from '@/assets/lesstalk/bowl.webp';
import LesstalkImage from '@/assets/lesstalk/lesstolkleft.svg';
const Pow = '/dogs/paw.svg';
import Dog from '@/assets/dogs/shetland.png';

import VideoModal from './VideoModal';

const Arrow = '/icons/arrow.svg';

export default function LessTalk() {
  const { t } = useTranslation();
  const [videoOpen, setVideoOpen] = useState(false);

  const closeVideo = useCallback(() => setVideoOpen(false), []);

  return (
    <div className="lesstalk container">
      <div className="lesstalk-sheltland">
        <div className="lesstalk-sheltland__circle1">
          <img src={LesstalkImage} alt="" />
          <div className="lesstalk-sheltland__circle2">
            <img src={Dog} alt="sheltland dog " />
          </div>
          <div className="lesstalk-sheltland-pow_left">
            <img src={Pow} alt="" />
          </div>
          <div className="lesstalk-sheltland-pow_top">
            <img src={Pow} alt="" />
          </div>
          <div className="lesstalk-sheltland-pow_right">
            <img src={Pow} alt="" />
          </div>
          <img src={Bowl} alt="" className="lesstalk-sheltland__bowl" width={110} height={73} />
        </div>
      </div>
      {videoOpen && <VideoModal onClose={closeVideo} />}
      <div className="lesstalk-content-block">
        <h2 className="lesstalk-title">
          {t('lesstalk.title')}
          <span>
            <img src={Arrow} alt="" className="lesstalk-title_arrow" />
          </span>
        </h2>
        <p className="lesstalk-description">{t('lesstalk.description')}</p>
        <div className="lesstalk-actions">
          <Link to="/lesstalk" className="lesstalk_btn btn">
            {t('lesstalk.button')}
          </Link>
          <button
            className="lesstalk-sheltland__btn play"
            onClick={() => setVideoOpen(true)}
            aria-label={t('lesstalk.playVideo')}
          />
        </div>
      </div>
    </div>
  );
}
