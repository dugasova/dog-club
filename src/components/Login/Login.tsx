import './Login.scss';

import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '@/context/useAuth';
import { authErrorKey } from '@/utils/authErrorKey';
import { redirectTarget } from '@/utils/redirectTarget';

export default function Login() {
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const { logIn } = useAuth();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setError('');

    try {
      await logIn(email, password);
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
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>{t('login.title')}</h2>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        <label htmlFor="login-email">{t('auth.email')}</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />
        <label htmlFor="login-password">{t('auth.password')}</label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />
        <button type="submit" className="login-button" disabled={isSubmitting}>
          {isSubmitting ? t('login.submitting') : t('login.button')}
        </button>
        <p className="login-help">
          {t('login.noAccount')}{' '}
          <Link to="/signup" state={location.state}>
            {t('login.signupLink')}
          </Link>
        </p>
      </form>
    </div>
  );
}
