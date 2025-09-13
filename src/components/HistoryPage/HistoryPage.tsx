'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from '~/components/ToastProvider/ToastProvider';
import { useAuth } from '~/context/AuthContext';
import { useRouter } from '~/i18n/navigation';
import { FirestoreService } from '~/services/firestoreService';
import { RequestHistory } from '~/types';
import styles from './HistoryPage.module.scss';

export function HistoryPage() {
  const t = useTranslations();
  const router = useRouter();
  const { user } = useAuth();
  const [history, setHistory] = useState<RequestHistory[]>([]);
  const [loading, setLoading] = useState(true);

  const toUrlSafeBase64 = (str: string): string => {
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  };

  const fetchHistory = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const userHistory = await FirestoreService.getUserRequestHistory(user.id);
      setHistory(userHistory);
    } catch {
      toast.error(t('history.errorFetch'));
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToRequest = (request: RequestHistory) => {
    const encodedUrl = toUrlSafeBase64(request.url);
    const encodedBody = toUrlSafeBase64(request.body || '{}');
    const headerParams = new URLSearchParams();
    Object.entries(request.headers).forEach(([key, value]) => {
      if (key && value) {
        headerParams.append(key, value);
      }
    });
    const queryString = headerParams.toString();
    const url = `/rest/${request.method}/${encodedUrl}/${encodedBody}${queryString ? `?${queryString}` : ''}`;
    router.push(url);
  };

  const handleDeleteRequest = async (historyId: string) => {
    const confirmed = window.confirm(t('history.confirmDelete'));
    if (!confirmed) return;
    try {
      await FirestoreService.deleteRequestHistory(historyId);
      setHistory((prev) => prev.filter((item) => item.id !== historyId));
    } catch {
      toast.error(t('history.errorDelete'));
    }
  };

  const handleClearAllHistory = async () => {
    if (!user?.id) return;
    const confirmed = window.confirm(t('history.confirmClear'));
    if (!confirmed) return;

    try {
      await FirestoreService.clearUserHistory(user.id);
      setHistory([]);
    } catch {
      toast.error(t('history.errorClear'));
    }
  };

  const formatTimestamp = (timestamp: string): string => {
    return new Date(timestamp).toLocaleString();
  };

  useEffect(() => {
    fetchHistory();
  }, [user?.id]);

  if (loading) {
    return (
      <div className={styles.container}>
        <h1 className={styles.title}>{t('history.history')}</h1>
        <div className={styles.loading}>{t('rest.loading')}</div>
      </div>
    );
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>{t('history.history')}</h1>
        {history.length === 0 ? (
          <div className={styles.noHistory}>
            <p className={styles.noHistoryText}>{t('history.noHistory')}</p>
            <button className={styles.restButton} onClick={() => router.push('/rest')}>
              {t('rest.title')}
            </button>
          </div>
        ) : (
          <div className={styles.historyContent}>
            <div className={styles.actions}>
              <button
                className={styles.clearButton}
                onClick={handleClearAllHistory}
                disabled={history.length === 0}
              >
                {t('history.clearAll')}
              </button>
            </div>
            <div className={styles.historyList}>
              {history.map((request) => (
                <div key={request.id} className={styles.historyItem}>
                  <div
                    className={styles.requestInfo}
                    onClick={() => handleNavigateToRequest(request)}
                  >
                    <div className={styles.requestHeader}>
                      <span className={styles.method}>{request.method}</span>
                      <span className={styles.url}>{request.url}</span>
                    </div>
                    <div className={styles.requestMeta}>
                      <span className={styles.status}> Status: {request.response.statusCode} </span>
                      <span className={styles.timestamp}>{formatTimestamp(request.timestamp)}</span>
                    </div>
                  </div>
                  <button
                    className={styles.deleteButton}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteRequest(request.id);
                    }}
                  >
                    {t('history.delete')}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
