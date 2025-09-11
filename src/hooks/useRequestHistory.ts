import { useCallback, useState } from 'react';
import { useAuth } from '~/context/AuthContext';
import { FirestoreService } from '~/services/firestoreService';
import { RequestHistory } from '../types';

interface UseRequestHistoryReturn {
  saveRequest: (
    requestData: Omit<RequestHistory, 'id' | 'userId' | 'timestamp'>,
  ) => Promise<string | null>;
  loading: boolean;
  error: string | null;
}

export const useRequestHistory = (): UseRequestHistoryReturn => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveRequest = useCallback(
    async (
      requestData: Omit<RequestHistory, 'id' | 'userId' | 'timestamp'>,
    ): Promise<string | null> => {
      if (!user) {
        setError('User not authenticated');
        return null;
      }

      try {
        setLoading(true);
        setError(null);

        const historyId = await FirestoreService.addRequestHistory(user.id, requestData);
        return historyId;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to save request';
        setError(errorMessage);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [user],
  );

  return {
    saveRequest,
    loading,
    error,
  };
};
