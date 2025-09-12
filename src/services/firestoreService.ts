import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { RequestHistory } from '~/types';
import { db } from '~/utils/firebase';

const COLLECTION_NAME = 'requestHistory';

export class FirestoreService {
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
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), historyData);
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

      const q = query(collection(db, COLLECTION_NAME), where('userId', '==', userId), limit(50));

      const querySnapshot = await getDocs(q);
      const history: RequestHistory[] = [];

      querySnapshot.forEach((doc) => {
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
        } catch {
          return;
        }
      });

      history.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      return history;
    } catch (error) {
      if (error instanceof Error && error.message.includes('index')) {
        return [];
      }

      throw new Error(
        `Failed to fetch request history: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  static async deleteRequestHistory(historyId: string): Promise<void> {
    try {
      if (!historyId) {
        throw new Error('History ID is required');
      }

      await deleteDoc(doc(db, COLLECTION_NAME, historyId));
    } catch (error) {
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

      const q = query(collection(db, COLLECTION_NAME), where('userId', '==', userId));

      const querySnapshot = await getDocs(q);
      const deletePromises = querySnapshot.docs.map((document) =>
        deleteDoc(doc(db, COLLECTION_NAME, document.id)),
      );

      await Promise.all(deletePromises);
    } catch (error) {
      throw new Error(
        `Failed to clear user history: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }
}
