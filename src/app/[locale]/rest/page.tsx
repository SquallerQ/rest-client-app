import { lazy, Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { ProtectedRoute } from '~/components/ProtectedRoute/ProtectedRoute';

const RestClient = lazy(() =>
  import('~/components/RestClient/RestClient').then((module) => ({
    default: module.RestClient,
  })),
);

export default function RestClientPage() {
  const t = useTranslations('rest');

  return (
    <ProtectedRoute>
      <div className="container">
        <h1>{t('title')}</h1>
        <Suspense fallback={<div>{t('loading')}</div>}>
          <RestClient />
        </Suspense>
      </div>
    </ProtectedRoute>
  );
}
