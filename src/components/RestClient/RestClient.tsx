'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from '~/components/ToastProvider/ToastProvider';
import { useAuth } from '~/context/AuthContext';
import { useVariables } from '~/context/VariablesContext';
import {
  CodeTabType,
  ExecuteRequestResponse,
  GeneratedCodeResponse,
  HeaderItem,
  HTTP_METHODS,
  RestClientConfig,
  RestClientError,
  RestClientProps,
  RestClientResponse,
  TabType,
} from './types';
import styles from './RestClient.module.scss';

export const RestClient: React.FC<RestClientProps> = ({ initialConfig = {} }) => {
  const t = useTranslations('rest');
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { replaceVariables, variables } = useVariables();

  const initialHeaders = Object.entries(
    initialConfig.headers || { 'Content-Type': 'application/json' },
  ).map(([key, value], index) => ({
    id: `header-${index}`,
    key,
    value,
  }));

  const [config, setConfig] = useState<Omit<RestClientConfig, 'headers'>>({
    method: initialConfig.method || 'GET',
    url: initialConfig.url || '',
    body: initialConfig.body || '',
  });
  const [headers, setHeaders] = useState<HeaderItem[]>(initialHeaders);
  const [response, setResponse] = useState<RestClientResponse | null>(null);
  const [error, setError] = useState<RestClientError | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('headers');
  const [activeCodeTab, setActiveCodeTab] = useState<CodeTabType>('curl');
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [codeLoading, setCodeLoading] = useState(false);

  const getHeadersObject = useCallback(() => {
    return headers.reduce(
      (acc, header) => {
        if (header.key.trim()) {
          acc[header.key] = header.value;
        }
        return acc;
      },
      {} as Record<string, string>,
    );
  }, [headers]);

  const updateUrl = useCallback(() => {
    if (!config.url) {
      return;
    }
    try {
      const encodedUrl = btoa(config.url);
      const shouldIncludeBody = ['POST', 'PUT', 'PATCH'].includes(config.method) && config.body;
      const encodedBody = shouldIncludeBody ? btoa(config.body) : btoa('{}');
      const searchParams = new URLSearchParams();
      const headersObj = getHeadersObject();
      Object.entries(headersObj).forEach(([key, value]) => {
        if (key && value) {
          searchParams.set(key, encodeURIComponent(value));
        }
      });
      const locale = pathname.split('/')[1] || 'en';
      let newUrl = `/${locale}/rest/${config.method}/${encodedUrl}/${encodedBody}`;
      if (searchParams.toString()) {
        newUrl += `?${searchParams.toString()}`;
      }
      router.replace(newUrl, { scroll: false });
    } catch {
      return;
    }
  }, [config, getHeadersObject, router, pathname]);

  useEffect(() => {
    const timeoutId = setTimeout(updateUrl, 1000);
    return () => clearTimeout(timeoutId);
  }, [updateUrl]);

  useEffect(() => {
    if (config.url) {
      generateCode();
    } else {
      setGeneratedCode('');
    }
  }, [config, headers, activeCodeTab, variables]);

  const generateCode = useCallback(async () => {
    if (!config.url) {
      setGeneratedCode('');
      return;
    }
    setCodeLoading(true);
    try {
      const headersObj = getHeadersObject();
      const processedConfig = {
        ...config,
        url: replaceVariables(config.url),
        headers: Object.fromEntries(
          Object.entries(headersObj).map(([key, value]) => [
            replaceVariables(key),
            replaceVariables(value),
          ]),
        ),
        body: replaceVariables(config.body),
      };

      const response = await fetch('/api/generate-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedLanguage: activeCodeTab,
          method: processedConfig.method,
          url: processedConfig.url,
          headers: processedConfig.headers,
          body: processedConfig.body,
        }),
      });
      const data: GeneratedCodeResponse = await response.json();
      if (data.success) {
        setGeneratedCode(data.code);
      } else {
        setGeneratedCode(`Error generating code: ${data.error}`);
      }
    } catch {
      setGeneratedCode('Failed to generate code');
    } finally {
      setCodeLoading(false);
    }
  }, [config, headers, activeCodeTab, replaceVariables, variables, getHeadersObject]);

  const updateConfig = useCallback((updates: Partial<Omit<RestClientConfig, 'headers'>>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  const addHeader = useCallback(() => {
    const newId = `header-${Date.now()}`;
    setHeaders((prev) => [...prev, { id: newId, key: '', value: '' }]);
  }, []);

  const removeHeader = useCallback((id: string) => {
    setHeaders((prev) => prev.filter((header) => header.id !== id));
  }, []);

  const updateHeaderKey = useCallback((id: string, newKey: string) => {
    setHeaders((prev) =>
      prev.map((header) => (header.id === id ? { ...header, key: newKey } : header)),
    );
  }, []);

  const updateHeaderValue = useCallback((id: string, value: string) => {
    setHeaders((prev) => prev.map((header) => (header.id === id ? { ...header, value } : header)));
  }, []);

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

    try {
      const headersObj = getHeadersObject();
      const processedConfig = {
        ...config,
        url: replaceVariables(config.url),
        headers: Object.fromEntries(
          Object.entries(headersObj).map(([key, value]) => [
            replaceVariables(key),
            replaceVariables(value),
          ]),
        ),
        body: replaceVariables(config.body),
      };

      const response = await fetch('/api/execute-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          method: processedConfig.method,
          url: processedConfig.url,
          headers: processedConfig.headers,
          body: processedConfig.body,
          userId: user?.id,
        }),
      });
      const data: ExecuteRequestResponse = await response.json();
      if (data.success && data.response) {
        setResponse(data.response);
        if (data.response.statusCode >= 200 && data.response.statusCode < 300) {
          toast.success(`Request successful (${data.response.statusCode})`);
        } else {
          toast.warning(`Request completed with status ${data.response.statusCode}`);
        }
        if (user?.id) {
          toast.info(t('requestSaved'));
        }
      } else if (data.error) {
        const allowedTypes: RestClientError['type'][] = [
          'network',
          'cors',
          'timeout',
          'parse',
          'unknown',
        ];
        const errorDetails: RestClientError = {
          message: data.error.message,
          type: allowedTypes.includes(data.error.type as RestClientError['type'])
            ? (data.error.type as RestClientError['type'])
            : 'unknown',
        };
        setError(errorDetails);
        toast.error(errorDetails.message);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      const errorDetails: RestClientError = {
        message: `Client error: ${errorMessage}`,
        type: 'unknown',
      };
      setError(errorDetails);
      toast.error(errorDetails.message);
    } finally {
      setLoading(false);
    }
  }, [config, headers, user?.id, t, replaceVariables, getHeadersObject]);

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
                      <button
                        onClick={() => removeHeader(header.id)}
                        className={styles.removeButton}
                      >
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

        <section className={styles.codeSection}>
          <div className={styles.codeHeader}>
            <h3 className={styles.codeTitle}>{t('generatedCode')}</h3>
            <div className={styles.codeTabs}>
              <button
                onClick={() => setActiveCodeTab('curl')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'curl' ? styles.active : ''}`}
              >
                cURL
              </button>
              <button
                onClick={() => setActiveCodeTab('javascript')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'javascript' ? styles.active : ''}`}
              >
                JavaScript
              </button>
              <button
                onClick={() => setActiveCodeTab('xhr')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'xhr' ? styles.active : ''}`}
              >
                JavaScript (XHR)
              </button>
              <button
                onClick={() => setActiveCodeTab('python')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'python' ? styles.active : ''}`}
              >
                Python
              </button>
              <button
                onClick={() => setActiveCodeTab('nodejs')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'nodejs' ? styles.active : ''}`}
              >
                Node.js
              </button>
              <button
                onClick={() => setActiveCodeTab('java')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'java' ? styles.active : ''}`}
              >
                Java
              </button>
              <button
                onClick={() => setActiveCodeTab('csharp')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'csharp' ? styles.active : ''}`}
              >
                C#
              </button>
              <button
                onClick={() => setActiveCodeTab('go')}
                className={`${styles.codeTabButton} ${activeCodeTab === 'go' ? styles.active : ''}`}
              >
                Go
              </button>
            </div>
          </div>
          {config.url ? (
            <div className={styles.codeBlock}>
              <button
                onClick={() => copyToClipboard(generatedCode)}
                className={styles.copyButton}
                disabled={codeLoading || !generatedCode}
              >
                {t('copyCode')}
              </button>
              <code className={styles.code}>
                {codeLoading ? 'Generating code...' : generatedCode || 'No code generated'}
              </code>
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
