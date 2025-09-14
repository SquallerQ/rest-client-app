import { cookies } from 'next/headers';
import { errorLog } from '~/utils/error';

export async function getUserIdFromCookies(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const userIdCookie = cookieStore.get('auth-user-id');
    if (userIdCookie?.value) {
      return userIdCookie.value;
    }

    const firebaseTokenCookie = cookieStore.get('firebase-token');
    if (firebaseTokenCookie?.value) {
      return null;
    }

    return null;
  } catch (error) {
    errorLog('Error extracting userId from cookies:', error);
    return null;
  }
}

export async function requireAuth(): Promise<string> {
  const userId = await getUserIdFromCookies();

  if (!userId) {
    throw new Error('Authentication required');
  }

  return userId;
}
