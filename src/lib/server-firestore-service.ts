import { RequestHistory } from '~/types';
import { errorLog } from '~/utils/error';
import { adminDb } from './firebase-admin';

const COLLECTION_NAME = 'requestHistory';

export class ServerFirestoreService {
  static async addRequestHistory(
    userId: string,
    requestData: Omit<RequestHistory, 'id' | 'userId' | 'timestamp'>,
  ): Promise<string> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const historyData = {
        ...requestData,
        userId,
        timestamp: new Date().toISOString(),
        createdAt: new Date(),
      };

      const docRef = await adminDb.collection(COLLECTION_NAME).add(historyData);
      return docRef.id;
    } catch (error) {
      throw new Error(
        `Failed to save request history: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }
  static async getUserRequestHistory(userId: string): Promise<RequestHistory[]> {
    try {
      if (!userId) {
        return [];
      }

      const snapshot = await adminDb
        .collection(COLLECTION_NAME)
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get();

      if (snapshot.empty) {
        return [];
      }

      const history: RequestHistory[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        try {
          history.push({
            id: doc.id,
            userId: data.userId || '',
            method: data.method || 'GET',
            url: data.url || '',
            headers: data.headers || {},
            body: data.body || '',
            response: data.response || { statusCode: 0, responseBody: '', responseSize: 0 },
            duration: data.duration || 0,
            requestSize: data.requestSize || 0,
            timestamp: data.timestamp || new Date().toISOString(),
            errorDetails: data.errorDetails || null,
          });
        } catch (error) {
          errorLog('Error parsing history document:', doc.id, error);
          return;
        }
      });

      return history;
    } catch (error) {
      errorLog('Failed to fetch request history:', error);

      if (error instanceof Error && error.message.includes('index')) {
        errorLog('Firestore index not ready, returning empty history');
        return [];
      }

      throw new Error(
        `Failed to fetch request history: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  static async deleteRequestHistory(historyId: string, userId: string): Promise<void> {
    try {
      if (!historyId || !userId) {
        throw new Error('History ID and User ID are required');
      }
      const docRef = adminDb.collection(COLLECTION_NAME).doc(historyId);
      const doc = await docRef.get();

      if (!doc.exists) {
        throw new Error('Request history not found');
      }

      const data = doc.data();
      if (data?.userId !== userId) {
        throw new Error("Unauthorized: Cannot delete other user's history");
      }

      await docRef.delete();
    } catch (error) {
      errorLog('Failed to delete request history:', error);
      throw new Error(
        `Failed to delete request history: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  static async clearUserHistory(userId: string): Promise<void> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const snapshot = await adminDb
        .collection(COLLECTION_NAME)
        .where('userId', '==', userId)
        .get();

      if (snapshot.empty) {
        return;
      }

      const batch = adminDb.batch();
      let operationCount = 0;
      const maxBatchSize = 500;

      for (const doc of snapshot.docs) {
        batch.delete(doc.ref);
        operationCount++;

        if (operationCount >= maxBatchSize) {
          await batch.commit();
          operationCount = 0;
        }
      }

      if (operationCount > 0) {
        await batch.commit();
      }
    } catch (error) {
      errorLog('Failed to clear user history:', error);
      throw new Error(
        `Failed to clear user history: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }
}
