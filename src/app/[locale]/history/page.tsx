import { useTranslations } from 'next-intl';
import { ProtectedRoute } from '~/components/ProtectedRoute/ProtectedRoute';

export default function HistoryPage() {
  const t = useTranslations('navigation');

  return (
    <ProtectedRoute>
      <main>
        <h1>{t('history')}</h1>
        <p>Request history</p>
      </main>
    </ProtectedRoute>
  );
}
