import { lazy, Suspense } from 'react';
import { cookies } from 'next/headers';
import { ProtectedRoute } from '~/components/ProtectedRoute/ProtectedRoute';
import { ServerFirestoreService } from '~/lib/server-firestore-service';
import { RequestHistory } from '~/types';

const HistoryPage = lazy(() =>
  import('~/components/HistoryPage/HistoryPage').then((module) => ({
    default: module.HistoryPage,
  })),
);

async function getUserIdFromAuth(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const userIdCookie = cookieStore.get('auth-user-id');
    return userIdCookie?.value || null;
  } catch {
    return null;
  }
}

async function getHistoryData(userId: string): Promise<RequestHistory[]> {
  try {
    return await ServerFirestoreService.getUserRequestHistory(userId);
  } catch {
    return [];
  }
}

interface Props {
  searchParams: Promise<{ userId?: string }>;
}

export default async function HistoryRoute({ searchParams }: Props) {
  const params = await searchParams;

  const userId = params.userId || (await getUserIdFromAuth());

  let history: RequestHistory[] = [];
  if (userId) {
    history = await getHistoryData(userId);
  }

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
        <HistoryPage initialHistory={history} userId={userId} />
      </Suspense>
    </ProtectedRoute>
  );
}
