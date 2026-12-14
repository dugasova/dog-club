import './LessTalk.scss';

import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import Bowl from '@/assets/lesstalk/bowl.webp';
import LesstalkImage from '@/assets/lesstalk/lesstolkleft.svg';
import { useEscapeKey } from '@/hooks/useEscapeKey';
const Pow = '/dogs/paw.svg';
import Dog from '@/assets/dogs/shetland.png';
const Arrow = '/icons/arrow.svg';
const VIDEO_ID = 'nYMRS24mATg';

export default function LessTalk() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [videoOpen, setVideoOpen] = useState(false);

  const handleToLessTalkContent = () => {
    navigate('/lesstalk');
  };
  const closeVideo = useCallback(() => setVideoOpen(false), []);
  useEscapeKey(closeVideo);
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

      {videoOpen && (
        <div
          role="presentation"
          className="video-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeVideo();
          }}
        >
          <div
            className="video-modal__content"
            role="dialog"
            aria-modal="true"
            aria-label={t('lesstalk.playVideo')}
          >
            <button
              type="button"
              className="video-modal__close"
              onClick={closeVideo}
              aria-label={t('common.close')}
            >
              ×
            </button>
            {/* stays visible behind the player until YouTube paints over it */}
            <p className="video-modal__loading" role="status">
              {t('common.loading')}
            </p>
            <iframe
              src={`https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1`}
              title="Dog club video"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
            {/* the embed can fail (no network, video removed), so keep a direct link */}
            <a
              className="video-modal__fallback"
              href={`https://www.youtube.com/watch?v=${VIDEO_ID}`}
              target="_blank"
              rel="noreferrer"
            >
              {t('lesstalk.watchOnYoutube')}
            </a>
          </div>
        </div>
      )}
      <div className="lesstalk-content-block">
        <h2 className="lesstalk-title">
          {t('lesstalk.title')}
          <span>
            <img src={Arrow} alt="" className="lesstalk-title_arrow" />
          </span>
        </h2>
        <p className="lesstalk-description">{t('lesstalk.description')}</p>
        <div className="lesstalk-actions">
          <button onClick={handleToLessTalkContent} className="lesstalk_btn btn">
            {t('lesstalk.button')}
          </button>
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
