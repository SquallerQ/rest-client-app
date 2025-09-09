import { useTranslations } from 'next-intl';
import { ProtectedRoute } from '~/components/ProtectedRoute/ProtectedRoute';

export default function VariablesPage() {
  const t = useTranslations('navigation');

  return (
    <ProtectedRoute>
      <main>
        <h1>{t('variables')}</h1>
        <p>Environment variables will be managed here</p>
      </main>
    </ProtectedRoute>
  );
}
