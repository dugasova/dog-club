import './SignUp.scss';

import type { FormEvent } from 'react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '@/context/useAuth';
import { authErrorKey } from '@/utils/authErrorKey';
import { redirectTarget } from '@/utils/redirectTarget';

export default function SignUp() {
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signUp } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setError('');
    try {
      await signUp(email, password);
      navigate(redirectTarget(location.state), { replace: true });
    } catch (err) {
      setError(t(authErrorKey(err)));
      console.error(err);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-container">
      <form onSubmit={handleSubmit} className="signup-form">
        <h2>{t('signup.title')}</h2>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        <label htmlFor="signup-email">{t('auth.email')}</label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <label htmlFor="signup-password">{t('auth.password')}</label>
        <input
          id="signup-password"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          minLength={6}
          aria-describedby="signup-password-hint"
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <p id="signup-password-hint" className="signup-hint">
          {t('auth.passwordHint')}
        </p>
        <button className="signup-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('signup.submitting') : t('signup.button')}
        </button>
        <p className="signup-help">
          {t('signup.alreadyMember')}{' '}
          <Link to="/login" state={location.state} className="signup-link">
            {t('signup.loginLink')}
          </Link>
        </p>
      </form>
    </div>
  );
}
