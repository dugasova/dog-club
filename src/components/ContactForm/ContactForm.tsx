import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { type ContactFormData, contactSchema } from './contactSchema';

interface ContactFormProps {
  formClassName?: string;
  submitLabel: string;
  submitClassName?: string;
}

export default function ContactForm({
  formClassName,
  submitLabel,
  submitClassName,
}: ContactFormProps) {
  const { t } = useTranslation();
  const [submittedName, setSubmittedName] = useState('');
  const id = useId();
  const ids = {
    name: `${id}-name`,
    petName: `${id}-petName`,
    phone: `${id}-phone`,
    email: `${id}-email`,
    privacy: `${id}-privacy`,
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema(t)),
    defaultValues: { name: '', petName: '', phone: '', email: '', privacy: false },
  });

  const onSubmit = async (data: ContactFormData) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSubmittedName(data.name);
      reset();
    } catch (error) {
      console.error('Submission error:', error);
    }
  };

  return (
    <>
      <form className={formClassName} onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <img src="/icons/people.svg" alt="" className="input-icon" />
          <label htmlFor={ids.name} className="visually-hidden">
            {t('experts.form.yourName')}
          </label>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <input
                id={ids.name}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? `${ids.name}-error` : undefined}
                type="text"
                {...field}
                placeholder={t('experts.form.yourName')}
              />
            )}
          />
          {errors.name && (
            <span id={`${ids.name}-error`} className="error-text">
              {errors.name.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <img src="/icons/dog-barking.svg" alt="" className="input-icon" />
          <label htmlFor={ids.petName} className="visually-hidden">
            {t('experts.form.petName')}
          </label>
          <Controller
            name="petName"
            control={control}
            render={({ field }) => (
              <input
                id={ids.petName}
                aria-invalid={errors.petName ? true : undefined}
                aria-describedby={errors.petName ? `${ids.petName}-error` : undefined}
                type="text"
                {...field}
                placeholder={t('experts.form.petName')}
              />
            )}
          />
          {errors.petName && (
            <span id={`${ids.petName}-error`} className="error-text">
              {errors.petName.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <img src="/icons/phone.svg" alt="" className="input-icon" />
          <label htmlFor={ids.phone} className="visually-hidden">
            {t('experts.form.yourPhone')}
          </label>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <input
                id={ids.phone}
                aria-invalid={errors.phone ? true : undefined}
                aria-describedby={errors.phone ? `${ids.phone}-error` : undefined}
                type="tel"
                {...field}
                placeholder={t('experts.form.yourPhone')}
              />
            )}
          />
          {errors.phone && (
            <span id={`${ids.phone}-error`} className="error-text">
              {errors.phone.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <img src="/icons/email.svg" alt="" className="input-icon" />
          <label htmlFor={ids.email} className="visually-hidden">
            {t('experts.form.yourEmail')}
          </label>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <input
                id={ids.email}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? `${ids.email}-error` : undefined}
                type="email"
                {...field}
                placeholder={t('experts.form.yourEmail')}
              />
            )}
          />
          {errors.email && (
            <span id={`${ids.email}-error`} className="error-text">
              {errors.email.message}
            </span>
          )}
        </div>

        <button type="submit" disabled={isSubmitting} className={submitClassName}>
          {isSubmitting ? t('experts.form.sending') : submitLabel}
        </button>

        <div className="experts-form-privacy-container">
          <div className="experts-form-privacy">
            <Controller
              name="privacy"
              control={control}
              render={({ field: { value, ...field } }) => (
                <input
                  className="experts-form-checkbox"
                  type="checkbox"
                  id={ids.privacy}
                  aria-invalid={errors.privacy ? true : undefined}
                  aria-describedby={errors.privacy ? `${ids.privacy}-error` : undefined}
                  checked={value}
                  {...field}
                />
              )}
            />
            <label htmlFor={ids.privacy}>{t('experts.form.privacyAgree')}</label>
          </div>
          {errors.privacy && (
            <span id={`${ids.privacy}-error`} className="error-text">
              {errors.privacy.message}
            </span>
          )}
        </div>
      </form>

      {submittedName && (
        <div className="success-message" role="status">
          <p className="success-message-text">
            {t('experts.successContact', { name: submittedName })}
          </p>
          <button
            type="button"
            className="success-message-close"
            aria-label={t('common.close')}
            onClick={() => setSubmittedName('')}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
