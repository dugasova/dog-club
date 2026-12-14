import './Footer.scss';

import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';

import Dog from '@/assets/dogs/footerdog.png';

import FooterForm from './FooterForm';

const Logo = '/icons/logo.svg';
const FacebookIcon = '/icons/facebook.svg';
const InstagramIcon = '/icons/instagram.svg';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <div className="footer">
      <div className="footer-content">
        <div className="footer-content-social">
          <img src={Logo} alt="DogClub" className="footer-content-icon footer-original-logo" />
          <div className="footer-content-contacts">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-content-link"
            >
              <img src={FacebookIcon} alt="Facebook" className="footer-content-icon" />
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-content-link"
            >
              <img src={InstagramIcon} alt="Instagram" className="footer-content-icon" />
            </a>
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
        <img src={Dog} alt="" />
      </div>
      <img src={Logo} alt="DogClub" className="footer-content-icon footer-mobile-logo" />
    </div>
  );
}
