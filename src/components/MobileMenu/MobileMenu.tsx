import './MobileMenu.scss';

import { type ReactNode, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';

import { useDialogFocus } from '@/hooks/useDialogFocus';
import { useEscapeKey } from '@/hooks/useEscapeKey';

const Logo = '/icons/logo.svg';
const CloseMobile = '/icons/closemobile.svg';
const Instagram = '/icons/instagram.svg';
const Facebook = '/icons/facebook.svg';

interface MobileMenuProps {
  onClose: () => void;
  children?: ReactNode;
}

export default function MobileMenu({ onClose, children }: MobileMenuProps) {
  const { t } = useTranslation();
  const menuItems = [
    { name: t('menu.lessTalk'), link: '/' },
    { name: t('menu.services'), link: '/services' },
    { name: t('menu.happyCustomer'), link: '/happy-customer' },
    { name: t('menu.contact'), link: '/contact' },
  ];
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef);
  useEscapeKey(onClose);

  return (
    <div
      className="mobile"
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={t('header.menu')}
    >
      <header className="mobile-menu-header">
        <img src={Logo} alt="DogClub" className="mobile-menu-logo" />
        <button className="mobile-menu-close" type="button" onClick={onClose}>
          <img src={CloseMobile} alt={t('common.close')} className="mobile-menu-close__icon" />
        </button>
      </header>
      <nav className="mobile-menu">
        <ul className="mobile-menu-list">
          {menuItems.map((item, index) => (
            <li key={index} className="mobile-menu-item">
              <NavLink to={item.link} className="mobile-menu-link" onClick={onClose}>
                {item.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      {children && <div className="mobile-menu-actions">{children}</div>}
      <div className="social">
        <a
          href="https://www.instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          className="social-link"
          onClick={onClose}
        >
          <img src={Instagram} alt="Instagram" className="social-icon" />
        </a>
        <a
          href="https://www.facebook.com"
          target="_blank"
          rel="noopener noreferrer"
          className="social-link"
          onClick={onClose}
        >
          <img src={Facebook} alt="Facebook" className="social-icon" />
        </a>
      </div>
    </div>
  );
}
