import './SignUp.scss';

import type { FormEvent } from 'react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '@/context/useAuth';
import { authErrorKey } from '@/utils/authErrorKey';

export default function SignUp() {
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
      navigate('/account');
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
        {error && <p className="error-message">{error}</p>}
        <input
          type="email"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="signup-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('signup.submitting') : t('signup.button')}
        </button>
        <p>
          {t('signup.alreadyMember')}{' '}
          <Link to="/login" className="signup-link">
            {t('signup.loginLink')}
          </Link>
        </p>
      </form>
    </div>
  );
}
