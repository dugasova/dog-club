import { useTranslation } from 'react-i18next';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '@/context/useAuth';
import { redirectTarget } from '@/utils/redirectTarget';

export default function GuestRoute() {
  const location = useLocation();
  const { user, loading } = useAuth();
  const { t } = useTranslation();

  if (loading) return <p role="status">{t('common.loading')}</p>;
  if (user) return <Navigate to={redirectTarget(location.state)} replace />;

  return <Outlet />;
}
