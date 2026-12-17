import './Experts.scss';

import { useTranslation } from 'react-i18next';

import ContactForm from '../ContactForm/ContactForm';

interface ExpertsFormProps {
  /** button text; Home keeps "Explore more" */
  submitLabel?: string;
}

export default function ExpertsForm({ submitLabel }: ExpertsFormProps) {
  const { t } = useTranslation();

  return (
    <div className="experts-content">
      <h2 className="experts-title">{t('experts.title')}</h2>
      <p className="experts-description">{t('experts.description')}</p>
      <ContactForm
        formClassName="experts-form"
        submitLabel={submitLabel ?? t('experts.form.exploreMore')}
        submitClassName="experts-form-btn btn"
      />
    </div>
  );
}
