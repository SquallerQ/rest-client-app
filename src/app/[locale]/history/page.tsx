import { HistoryPage } from '~/components/HistoryPage/HistoryPage';
import { ProtectedRoute } from '~/components/ProtectedRoute/ProtectedRoute';

export default function HistoryRoute() {
  return (
    <ProtectedRoute>
      <HistoryPage />
    </ProtectedRoute>
  );
}
