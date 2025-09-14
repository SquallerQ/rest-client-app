'use client';

import React, { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from '~/components/ToastProvider/ToastProvider';
import { useRouter } from '~/i18n/navigation';
import { RequestHistory } from '~/types';
import styles from './HistoryPage.module.scss';

interface HistoryPageProps {
  initialHistory: RequestHistory[];
  userId: string | null;
}

export function HistoryPage({ initialHistory, userId }: HistoryPageProps) {
  const t = useTranslations();
  const router = useRouter();
  const [history, setHistory] = useState<RequestHistory[]>(initialHistory);
  const [isPending, startTransition] = useTransition();

  const toUrlSafeBase64 = (str: string): string => {
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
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
    const url = `/rest/${request.method}/${encodedUrl}/${encodedBody}${
      queryString ? `?${queryString}` : ''
    }`;
    router.push(url);
  };

  const handleDeleteRequest = async (historyId: string) => {
    if (!userId) {
      toast.error('Authentication required');
      return;
    }

    const confirmed = window.confirm(t('history.confirmDelete'));
    if (!confirmed) return;

    startTransition(async () => {
      try {
        const response = await fetch(`/api/history?userId=${userId}&historyId=${historyId}`, {
          method: 'DELETE',
        });

        const data = await response.json();

        if (data.success) {
          setHistory((prev) => prev.filter((item) => item.id !== historyId));
          toast.success(t('history.deleteSuccess'));
        } else {
          toast.error(data.error || 'Failed to delete request');
        }
      } catch {
        toast.error(t('history.errorDelete'));
      }
    });
  };

  const handleClearAllHistory = async () => {
    if (!userId) {
      toast.error('Authentication required');
      return;
    }

    const confirmed = window.confirm(t('history.confirmClear'));
    if (!confirmed) return;

    startTransition(async () => {
      try {
        const response = await fetch(`/api/history?userId=${userId}&clearAll=true`, {
          method: 'DELETE',
        });

        const data = await response.json();

        if (data.success) {
          setHistory([]);
          toast.success(t('history.clearSuccess'));
        } else {
          toast.error(data.error || 'Failed to clear history');
        }
      } catch {
        toast.error(t('history.errorClear'));
      }
    });
  };

  const formatTimestamp = (timestamp: string): string => {
    return new Date(timestamp).toLocaleString();
  };

  const formatDuration = (duration: number): string => {
    return `${duration}ms`;
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getStatusClass = (statusCode: number): string => {
    if (statusCode >= 200 && statusCode < 300) return 'success';
    if (statusCode >= 400 && statusCode < 500) return 'clientError';
    if (statusCode >= 500) return 'serverError';
    return 'other';
  };

  if (!userId) {
    return (
      <main className={styles.main}>
        <div className={styles.container}>
          <h1 className={styles.title}>{t('history.history')}</h1>
          <div className={styles.noHistory}>
            <p className={styles.noHistoryText}>Please sign in to view your request history</p>
            <div className={styles.suggestions}>
              <button className={styles.restButton} onClick={() => router.push('/sign-in')}>
                Sign In
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>{t('history.history')}</h1>

        {history.length === 0 ? (
          <div className={styles.noHistory}>
            <p className={styles.noHistoryText}>{t('history.noHistory')}</p>
            <p className={styles.emptyMessage}>{t('history.emptyMessage')}</p>
            <div className={styles.suggestions}>
              <button className={styles.restButton} onClick={() => router.push('/rest')}>
                {t('rest.title')}
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.historyContent}>
            <div className={styles.actions}>
              <button
                className={styles.clearButton}
                onClick={handleClearAllHistory}
                disabled={history.length === 0 || isPending}
              >
                {isPending ? t('history.clearing') : t('history.clearAll')}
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
                      {request.errorDetails && (
                        <span className={styles.errorBadge}>{t('history.error')}</span>
                      )}
                    </div>

                    <div className={styles.requestMeta}>
                      <span
                        className={`${styles.status} ${styles[getStatusClass(request.response.statusCode)]}`}
                      >
                        {t('history.status')}: {request.response.statusCode || 'Error'}
                      </span>
                      <span className={styles.duration}>
                        {t('history.duration')}: {formatDuration(request.duration)}
                      </span>
                      <span className={styles.size}>
                        {t('history.responseSize')}: {formatBytes(request.response.responseSize)}
                      </span>
                      <span className={styles.requestSize}>
                        {t('history.requestSize')}: {formatBytes(request.requestSize)}
                      </span>
                      <span className={styles.timestamp}>{formatTimestamp(request.timestamp)}</span>
                    </div>

                    {request.errorDetails && (
                      <div className={styles.errorDetails}>
                        <span className={styles.errorMessage}>{request.errorDetails.message}</span>
                        {request.errorDetails.code && (
                          <span className={styles.errorCode}>({request.errorDetails.code})</span>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    className={styles.deleteButton}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteRequest(request.id);
                    }}
                    disabled={isPending}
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
