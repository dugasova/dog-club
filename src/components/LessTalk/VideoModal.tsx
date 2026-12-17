import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useDialogFocus } from '@/hooks/useDialogFocus';
import { useEscapeKey } from '@/hooks/useEscapeKey';

const VIDEO_ID = 'nYMRS24mATg';

export default function VideoModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  useEscapeKey(onClose);
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef);

  return (
    <div
      role="presentation"
      className="video-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="video-modal__content"
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('lesstalk.playVideo')}
      >
        <button
          type="button"
          className="video-modal__close"
          onClick={onClose}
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
  );
}
