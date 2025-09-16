import React from 'react';
import { useTranslations } from 'next-intl';
import type { RequestSectionProps } from './RequestSection.types';
import { HTTP_METHODS, type HttpMethod } from '../../types';
import styles from '../../RestClient.module.scss';

export const RequestSection: React.FC<RequestSectionProps> = ({
  config,
  headers,
  variables,
  activeTab,
  loading,
  replaceVariables,
  updateConfig,
  addHeader,
  removeHeader,
  updateHeaderKey,
  updateHeaderValue,
  prettifyJson,
  sendRequest,
  setActiveTab,
}) => {
  const t = useTranslations('rest');

  const handleMethodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const method = e.target.value as HttpMethod;
    updateConfig({ method });
  };

  return (
    <section className={styles.requestSection}>
      <h1 className={styles.title}>{t('title')}</h1>

      {variables.length > 0 && (
        <div className={styles.variablesInfo}>
          <span>{t('availableVariables')}: </span>
          {variables.map((variable, index) => (
            <span key={variable.name}>
              <code className={styles.variableTag}>{`{{${variable.name}}}`}</code>
              {index < variables.length - 1 && ', '}
            </span>
          ))}
        </div>
      )}

      <div className={styles.methodUrlRow}>
        <select value={config.method} onChange={handleMethodChange} className={styles.methodSelect}>
          {HTTP_METHODS.map((method) => (
            <option key={method} value={method}>
              {method}
            </option>
          ))}
        </select>
        <input
          type="url"
          value={config.url}
          onChange={(e) => updateConfig({ url: e.target.value })}
          placeholder="https://api.example.com/{{endpoint}}"
          className={styles.urlInput}
          title={config.url ? replaceVariables(config.url) : ''}
        />
        <button
          onClick={sendRequest}
          disabled={!config.url || loading}
          className={`${styles.sendButton} ${loading ? styles.loading : ''}`}
        >
          {t('sendRequest')}
        </button>
      </div>

      <div className={styles.tabsContainer}>
        <div className={styles.tabs}>
          <button
            onClick={() => setActiveTab('headers')}
            className={`${styles.tabButton} ${activeTab === 'headers' ? styles.active : ''}`}
          >
            {t('headers')}
          </button>
          <button
            onClick={() => setActiveTab('body')}
            className={`${styles.tabButton} ${activeTab === 'body' ? styles.active : ''}`}
          >
            {t('body')}
          </button>
        </div>

        <div className={styles.tabContent}>
          {activeTab === 'headers' && (
            <div className={styles.headersContainer}>
              {headers.map((header) => (
                <div key={header.id} className={styles.headerRow}>
                  <input
                    type="text"
                    value={header.key}
                    onChange={(e) => updateHeaderKey(header.id, e.target.value)}
                    placeholder={t('key')}
                    className={styles.headerInput}
                    title={header.key ? replaceVariables(header.key) : ''}
                  />
                  <input
                    type="text"
                    value={header.value}
                    onChange={(e) => updateHeaderValue(header.id, e.target.value)}
                    placeholder={t('value')}
                    className={styles.headerInput}
                    title={header.value ? replaceVariables(header.value) : ''}
                  />
                  <button onClick={() => removeHeader(header.id)} className={styles.removeButton}>
                    {t('removeHeader')}
                  </button>
                </div>
              ))}
              <button onClick={addHeader} className={styles.addButton}>
                {t('addHeader')}
              </button>
            </div>
          )}

          {activeTab === 'body' && (
            <div className={styles.bodyContainer}>
              <div className={styles.bodyActions}>
                <button onClick={prettifyJson} className={styles.prettifyButton}>
                  {t('prettify')}
                </button>
              </div>
              <textarea
                value={config.body}
                onChange={(e) => updateConfig({ body: e.target.value })}
                placeholder='{"key": "{{value}}"}'
                className={styles.bodyTextarea}
                title={config.body ? replaceVariables(config.body) : ''}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
