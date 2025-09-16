import React from 'react';
import { useTranslations } from 'next-intl';
import type { ResponseSectionProps } from './ResponseSection.types';
import styles from '../../RestClient.module.scss';

export const ResponseSection: React.FC<ResponseSectionProps> = ({
  response,
  error,
  formatBytes,
  getStatusCodeClass,
}) => {
  const t = useTranslations('rest');

  return (
    <section className={styles.responseSection}>
      <div className={styles.responseHeader}>
        <h3 className={styles.responseTitle}>{t('response')}</h3>
        {response && (
          <div className={styles.responseStats}>
            <div className={styles.responseStat}>
              <span className={styles.label}>{t('status')}:</span>
              <span
                className={`${styles.statusCode} ${styles[getStatusCodeClass(response.statusCode)]}`}
              >
                {response.statusCode} {response.statusText}
              </span>
            </div>
            <div className={styles.responseStat}>
              <span className={styles.label}>{t('size')}:</span>
              <span>{formatBytes(response.responseSize)}</span>
            </div>
            <div className={styles.responseStat}>
              <span className={styles.label}>{t('duration')}:</span>
              <span>{response.duration}ms</span>
            </div>
          </div>
        )}
      </div>

      {error && <div className={styles.errorMessage}>{error.message}</div>}

      {response ? (
        <div className={styles.responseBody}> {response.responseBody || t('noResponse')} </div>
      ) : (
        <div className={styles.noResponse}>{t('noResponse')}</div>
      )}
    </section>
  );
};
