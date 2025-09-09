'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '~/context/AuthContext';
import { useRouter } from '~/i18n/navigation';
import styles from './ProtectedRoute.module.scss';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const t = useTranslations('common');
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/sign-in');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return <div className={styles.loading}>{t('loading')}</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
