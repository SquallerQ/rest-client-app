import { lazy, Suspense } from 'react';
import { ProtectedRoute } from '~/components/ProtectedRoute/ProtectedRoute';

const HistoryPageClient = lazy(() =>
  import('~/components/HistoryPage/HistoryPage').then((module) => ({
    default: module.HistoryPageClient,
  })),
);

export default function HistoryPage() {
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
            Loading history...
          </div>
        }
      >
        <HistoryPageClient />
      </Suspense>
    </ProtectedRoute>
  );
}
