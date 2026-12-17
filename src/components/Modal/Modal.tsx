import './Modal.scss';

import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useDialogFocus } from '@/hooks/useDialogFocus';
import { useEscapeKey } from '@/hooks/useEscapeKey';

const Close = '/icons/closemodal.svg';

interface ModalProps {
  handleClick: () => void;
  children: React.ReactNode;
  backdropClassName?: string;
  // id of the element that names the dialog, usually its heading
  labelledBy?: string;
}

export default function Modal({
  handleClick,
  children,
  backdropClassName,
  labelledBy,
}: ModalProps) {
  useEscapeKey(handleClick);
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef);

  return (
    <div
      className="modal"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClick();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`modal-backdrop ${backdropClassName ?? ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={handleClick}
          aria-label={t('common.close')}
        >
          <img src={Close} alt="" />
        </button>
        <div className="modal-content">{children}</div>
      </div>
    </div>
  );
}
