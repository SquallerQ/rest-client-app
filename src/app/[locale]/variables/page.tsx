import { lazy, Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { ProtectedRoute } from '~/components/ProtectedRoute/ProtectedRoute';

const VariablesPage = lazy(() =>
  import('~/components/VariablesPage/VariablesPage').then((module) => ({
    default: module.VariablesPage,
  })),
);

export default function VariablesRoute() {
  const t = useTranslations('variables');

  return (
    <ProtectedRoute>
      <Suspense
        fallback={
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '50vh',
              fontSize: '18px',
            }}
          >
            {t('loading')}
          </div>
        }
      >
        <VariablesPage />
      </Suspense>
    </ProtectedRoute>
  );
}
