import './Footer.scss';

import { NavLink } from 'react-router-dom';
const Logo = '/icons/logo.svg';
const FacebookIcon = '/icons/facebook.svg';
const InstagramIcon = '/icons/instagram.svg';
import { useTranslation } from 'react-i18next';

import Dog from '@/assets/dogs/footerdog.png';

import FooterForm from './FooterForm';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <div className="footer">
      <div className="footer-content">
        <div className="footer-content-social">
          <img src={Logo} alt="phone icon" className="footer-content-icon footer-original-logo" />
          <div className="footer-content-contacts">
            <img src={FacebookIcon} alt="facebook icon" className="footer-content-icon" />
            <img src={InstagramIcon} alt="instagram icon" className="footer-content-icon" />
          </div>
        </div>
      </div>
      <div className="footer-content-reference">
        <ul className="footer-nav-items">
          <li className="header-nav-item">
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive ? 'header-nav-link active' : 'header-nav-link'
              }
            >
              {t('menu.lessTalk')}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/services"
              className={({ isActive }) =>
                isActive ? 'header-nav-link active' : 'header-nav-link'
              }
            >
              {t('menu.services')}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/happy-customer"
              className={({ isActive }) =>
                isActive ? 'header-nav-link active' : 'header-nav-link'
              }
            >
              {t('menu.happyCustomer')}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                isActive ? 'header-nav-link active' : 'header-nav-link'
              }
            >
              {t('menu.contact')}
            </NavLink>
          </li>
        </ul>
      </div>
      <FooterForm />
      <div className="footer-pet">
        <img src={Dog} alt="Dog" />
      </div>
      <img src={Logo} alt="logo icon" className="footer-content-icon footer-mobile-logo" />
    </div>
  );
}
