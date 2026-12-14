import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { type FooterFormData, footerFormSchema } from './footerFormSchema';

export default function FooterForm() {
  const { t } = useTranslation();
  const [submittedName, setSubmittedName] = useState('');
  const id = useId();
  const ids = {
    name: `${id}-name`,
    message: `${id}-message`,
    privacy: `${id}-privacy`,
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FooterFormData>({
    resolver: zodResolver(footerFormSchema(t)),
    defaultValues: { name: '', message: '', privacy: false },
  });

  const onSubmit = async (data: FooterFormData) => {
    setSubmittedName('');
    // No backend yet: pretend the message is being sent.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSubmittedName(data.name);
    reset();
  };

  return (
    <form className="footer-to-contact" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="footer-to-contact__field">
        <div className="form-group">
          <img src="/icons/people.svg" alt="" className="input-icon" />
          <label htmlFor={ids.name} className="visually-hidden">
            {t('footer.form.name')}
          </label>
          <input
            id={ids.name}
            type="text"
            className="footer-name"
            placeholder={t('footer.form.name')}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${ids.name}-error` : undefined}
            {...register('name')}
          />
        </div>
        {errors.name && (
          <span id={`${ids.name}-error`} className="footer-to-contact__error">
            {errors.name.message}
          </span>
        )}
      </div>

      <div className="footer-to-contact__field">
        <div className="form-group">
          <label htmlFor={ids.message} className="visually-hidden">
            {t('footer.form.message')}
          </label>
          <input
            id={ids.message}
            type="text"
            className="footer-message"
            placeholder={t('footer.form.message')}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? `${ids.message}-error` : undefined}
            {...register('message')}
          />
        </div>
        {errors.message && (
          <span id={`${ids.message}-error`} className="footer-to-contact__error">
            {errors.message.message}
          </span>
        )}
      </div>

      <button type="submit" className="footer-to-contact__btn btn" disabled={isSubmitting}>
        {isSubmitting ? t('footer.form.sending') : t('footer.form.contactUs')}
      </button>

      <div className="footer-to-contact__field">
        <div className="experts-form-privacy">
          <input
            id={ids.privacy}
            type="checkbox"
            className="experts-form-checkbox"
            aria-invalid={errors.privacy ? true : undefined}
            aria-describedby={errors.privacy ? `${ids.privacy}-error` : undefined}
            {...register('privacy')}
          />
          <label htmlFor={ids.privacy}>{t('footer.form.privacyAgree')}</label>
        </div>
        {errors.privacy && (
          <span id={`${ids.privacy}-error`} className="footer-to-contact__error">
            {errors.privacy.message}
          </span>
        )}
      </div>

      {submittedName && (
        <p className="footer-to-contact__success" role="status">
          {t('footer.form.success', { name: submittedName })}
        </p>
      )}
    </form>
  );
}
