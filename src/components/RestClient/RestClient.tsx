'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from '~/components/ToastProvider/ToastProvider';
import { useRequestHistory } from '~/hooks/useRequestHistory';
import {
  HTTP_METHODS,
  RestClientConfig,
  RestClientError,
  RestClientProps,
  RestClientResponse,
} from '~/types';
import styles from './RestClient.module.scss';

type TabType = 'headers' | 'body';
type CodeTabType = 'curl' | 'fetch';

export const RestClient: React.FC<RestClientProps> = ({ initialConfig = {} }) => {
  const t = useTranslations('rest');
  const router = useRouter();
  const pathname = usePathname();
  const { saveRequest } = useRequestHistory();

  const [config, setConfig] = useState<RestClientConfig>({
    method: initialConfig.method || 'GET',
    url: initialConfig.url || '',
    headers: initialConfig.headers || { 'Content-Type': 'application/json' },
    body: initialConfig.body || '',
  });

  const [response, setResponse] = useState<RestClientResponse | null>(null);
  const [error, setError] = useState<RestClientError | null>(null);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<TabType>('headers');
  const [activeCodeTab, setActiveCodeTab] = useState<CodeTabType>('curl');

  const updateUrl = useCallback(() => {
    if (!config.url) {
      return;
    }

    try {
      const encodedUrl = btoa(config.url);
      const encodedBody = config.body ? btoa(config.body) : btoa('{}');

      const searchParams = new URLSearchParams();
      Object.entries(config.headers).forEach(([key, value]) => {
        if (key && value) {
          searchParams.set(key, value);
        }
      });

      const locale = pathname.split('/')[1] || 'en';

      const newUrl = `/${locale}/rest/${config.method}/${encodedUrl}/${encodedBody}${
        searchParams.toString() ? `?${searchParams.toString()}` : ''
      }`;

      router.replace(newUrl, { scroll: false });
    } catch {
      return;
    }
  }, [config, router, pathname]);

  useEffect(() => {
    const timeoutId = setTimeout(updateUrl, 500);
    return () => clearTimeout(timeoutId);
  }, [updateUrl]);

  const updateConfig = useCallback((updates: Partial<RestClientConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  const updateHeaders = useCallback(
    (headers: Record<string, string>) => {
      updateConfig({ headers });
    },
    [updateConfig],
  );

  const addHeader = useCallback(() => {
    const newKey = `header-${Date.now()}`;
    updateHeaders({ ...config.headers, [newKey]: '' });
  }, [config.headers, updateHeaders]);

  const removeHeader = useCallback(
    (key: string) => {
      const newHeaders = { ...config.headers };
      delete newHeaders[key];
      updateHeaders(newHeaders);
    },
    [config.headers, updateHeaders],
  );

  const updateHeaderKey = useCallback(
    (oldKey: string, newKey: string) => {
      if (oldKey === newKey) return;

      const newHeaders = { ...config.headers };
      const value = newHeaders[oldKey];
      delete newHeaders[oldKey];
      if (newKey) {
        newHeaders[newKey] = value;
      }
      updateHeaders(newHeaders);
    },
    [config.headers, updateHeaders],
  );

  const updateHeaderValue = useCallback(
    (key: string, value: string) => {
      updateHeaders({ ...config.headers, [key]: value });
    },
    [config.headers, updateHeaders],
  );

  const prettifyJson = useCallback(() => {
    try {
      const parsed = JSON.parse(config.body);
      const formatted = JSON.stringify(parsed, null, 2);
      updateConfig({ body: formatted });
      toast.success('JSON formatted successfully');
    } catch {
      toast.error(t('invalidJson'));
    }
  }, [config.body, updateConfig, t]);

  const generateCurlCommand = useCallback(() => {
    if (!config.url) return '';

    let command = `curl -X ${config.method}`;

    Object.entries(config.headers).forEach(([key, value]) => {
      if (key && value) {
        command += ` \\\n  -H "${key}: ${value}"`;
      }
    });

    if (config.body && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
      command += ` \\\n  -d '${config.body}'`;
    }

    command += ` \\\n  "${config.url}"`;

    return command;
  }, [config]);

  const generateFetchCode = useCallback(() => {
    if (!config.url) return '';

    const options: RequestInit = {
      method: config.method,
    };

    if (Object.keys(config.headers).length > 0) {
      options.headers = {};
      Object.entries(config.headers).forEach(([key, value]) => {
        if (key && value) {
          (options.headers as Record<string, string>)[key] = value;
        }
      });
    }

    if (config.body && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
      options.body = config.body;
    }

    const optionsStr = JSON.stringify(options, null, 2);

    return `fetch("${config.url}", ${optionsStr})
  .then(response => {
    if (!response.ok) {
      throw new Error(\`HTTP error! status: \${response.status}\`);
    }
    return response.json();
  })
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));`;
  }, [config]);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Code copied to clipboard');
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  }, []);

  const sendRequest = useCallback(async () => {
    if (!config.url) {
      toast.warning('Please enter a URL');
      return;
    }

    setLoading(true);
    setError(null);
    setResponse(null);

    const startTime = Date.now();

    try {
      const fetchOptions: RequestInit = {
        method: config.method,
        headers: {},
      };

      Object.entries(config.headers).forEach(([key, value]) => {
        if (key && value) {
          (fetchOptions.headers as Record<string, string>)[key] = value;
        }
      });

      if (config.body && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
        fetchOptions.body = config.body;
      }

      const fetchResponse = await fetch(config.url, fetchOptions);
      const endTime = Date.now();
      const duration = endTime - startTime;

      const responseText = await fetchResponse.text();
      const responseSize = new Blob([responseText]).size;

      const responseHeaders: Record<string, string> = {};
      fetchResponse.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      const responseData: RestClientResponse = {
        statusCode: fetchResponse.status,
        statusText: fetchResponse.statusText,
        responseBody: responseText,
        responseSize,
        duration,
        headers: responseHeaders,
      };

      setResponse(responseData);

      if (fetchResponse.ok) {
        toast.success(`Request successful (${fetchResponse.status})`);
      } else {
        toast.warning(`Request completed with status ${fetchResponse.status}`);
      }

      await saveRequest({
        method: config.method,
        url: config.url,
        headers: config.headers,
        body: config.body,
        response: {
          statusCode: responseData.statusCode,
          responseBody: responseData.responseBody,
          responseSize: responseData.responseSize,
        },
        duration,
        requestSize: new Blob([JSON.stringify(config)]).size,
        errorDetails: null,
      });

      toast.info(t('requestSaved'));
    } catch (err) {
      const endTime = Date.now();
      const duration = endTime - startTime;

      let errorDetails: RestClientError;

      if (err instanceof TypeError && err.message.includes('fetch')) {
        errorDetails = {
          message: t('corsError'),
          type: 'cors',
        };
      } else if (err instanceof Error) {
        errorDetails = {
          message: err.message,
          type: 'network',
        };
      } else {
        errorDetails = {
          message: t('networkError'),
          type: 'unknown',
        };
      }

      setError(errorDetails);
      toast.error(errorDetails.message);

      try {
        await saveRequest({
          method: config.method,
          url: config.url,
          headers: config.headers,
          body: config.body,
          response: {
            statusCode: 0,
            responseBody: '',
            responseSize: 0,
          },
          duration,
          requestSize: new Blob([JSON.stringify(config)]).size,
          errorDetails: {
            message: errorDetails.message,
            code: errorDetails.code,
          },
        });
      } catch {
        toast.error('Failed to save request to history');
      }
    } finally {
      setLoading(false);
    }
  }, [config, saveRequest, t]);

  const getStatusCodeClass = useCallback((statusCode: number) => {
    if (statusCode >= 200 && statusCode < 300) return 'success';
    if (statusCode >= 400 && statusCode < 500) return 'clientError';
    if (statusCode >= 500) return 'serverError';
    return 'other';
  }, []);

  const formatBytes = useCallback((bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }, []);

  return (
    <main className={styles.main}>
      <div className={styles.restClient}>
        <section className={styles.requestSection}>
          <h1 className={styles.title}>{t('title')}</h1>
          <div className={styles.methodUrlRow}>
            <select
              value={config.method}
              onChange={(e) =>
                updateConfig({ method: e.target.value as RestClientConfig['method'] })
              }
              className={styles.methodSelect}
            >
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
              placeholder="https://api.example.com/endpoint"
              className={styles.urlInput}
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
                  {Object.entries(config.headers).map(([key, value]) => (
                    <div key={key} className={styles.headerRow}>
                      <input
                        type="text"
                        value={key}
                        onChange={(e) => updateHeaderKey(key, e.target.value)}
                        placeholder={t('key')}
                        className={styles.headerInput}
                      />
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => updateHeaderValue(key, e.target.value)}
                        placeholder={t('value')}
                        className={styles.headerInput}
                      />
                      <button onClick={() => removeHeader(key)} className={styles.removeButton}>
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
                    placeholder='{"key": "value"}'
                    className={styles.bodyTextarea}
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className={styles.codeSection}>
          <div className={styles.codeHeader}>
            <h3 className={styles.codeTitle}>{t('generatedCode')}</h3>
            <div className={styles.codeTabs}>
              <button
                onClick={() => setActiveCodeTab('curl')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'curl' ? styles.active : ''}`}
              >
                {t('curl')}
              </button>
              <button
                onClick={() => setActiveCodeTab('fetch')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'fetch' ? styles.active : ''}`}
              >
                {t('fetch')}
              </button>
            </div>
          </div>

          {config.url ? (
            <div className={styles.codeBlock}>
              <button
                onClick={() =>
                  copyToClipboard(
                    activeCodeTab === 'curl' ? generateCurlCommand() : generateFetchCode(),
                  )
                }
                className={styles.copyButton}
              >
                {t('copyCode')}
              </button>
              <code>{activeCodeTab === 'curl' ? generateCurlCommand() : generateFetchCode()}</code>
            </div>
          ) : (
            <div className={styles.noCode}>{t('insufficientData')}</div>
          )}
        </section>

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
            <div className={styles.responseBody}>{response.responseBody || t('noResponse')}</div>
          ) : (
            <div className={styles.noResponse}>{t('noResponse')}</div>
          )}
        </section>
      </div>
    </main>
  );
};
