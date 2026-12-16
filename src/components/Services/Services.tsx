import './Services.scss';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { servicesData } from '@/data';

import Modal from '../Modal/Modal';
import ServiceSlider from './ServiceSlider';

const Arrowmore = '/icons/servicearrow.svg';

interface ServicesProps {
  /** true on /services: the title is the page h1 and there is no link to itself */
  isPage?: boolean;
}

type Service = (typeof servicesData)[number];

// translation key of a service name, e.g. serviceItems.grooming.title
const titleKey = (service: Service) => `serviceItems.${service.title.toLowerCase()}.title`;

export default function Services({ isPage = false }: ServicesProps) {
  const Title = isPage ? 'h1' : 'h2';
  // the service itself, not its text, so the modal is translated when shown
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const { t } = useTranslation();

  const closeServiceModal = () => setSelectedService(null);

  return (
    <section className="services">
      <div className="arrow" />
      <div className="container">
        <Title className="services-title">{t('menu.services')}</Title>

        {/* Mobile: slider */}
        <div className="services-slider-wrapper">
          <ServiceSlider items={servicesData} onCardClick={setSelectedService} />
        </div>

        {/* Tablet+: grid */}
        <ul className="services-cards">
          {servicesData.map((service) => (
            <li key={service.id} className="services-card">
              <button
                type="button"
                className="services-card__button"
                onClick={() => setSelectedService(service)}
              >
                <img className="services-card_image" src={service.src} alt="" />
                <h3 className="services-card_title">{t(titleKey(service))}</h3>
              </button>
            </li>
          ))}
        </ul>

        {/* on /services itself this would be a link to the same page */}
        {!isPage && (
          <div className="services-more">
            <Link to="/services" className="services-card_more">
              {t('services.moreServices')}
              <img className="services-arrow" src={Arrowmore} alt="" />
            </Link>
          </div>
        )}
      </div>

      {selectedService && (
        <Modal handleClick={closeServiceModal} labelledBy="service-modal-title">
          <div className="service-description-modal">
            <h2 id="service-modal-title">{t(titleKey(selectedService))}</h2>
            <p>{t(selectedService.description)}</p>
          </div>
        </Modal>
      )}
    </section>
  );
}
