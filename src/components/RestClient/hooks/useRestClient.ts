import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from '~/components/ToastProvider/ToastProvider';
import { useAuth } from '~/context/AuthContext';
import { useVariables } from '~/context/VariablesContext';
import type { UseRestClientProps, UseRestClientReturn } from './useRestClient.types';
import {
  CodeTabType,
  ExecuteRequestResponse,
  GeneratedCodeResponse,
  HeaderItem,
  RestClientConfig,
  RestClientError,
  RestClientResponse,
  TabType,
} from '../types';

export const useRestClient = ({
  initialConfig = {},
}: UseRestClientProps = {}): UseRestClientReturn => {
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
          toast.info('Request saved to history');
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
  }, [config, headers, user?.id, replaceVariables, getHeadersObject]);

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
      toast.error('Invalid JSON');
    }
  }, [config.body, updateConfig]);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Code copied to clipboard');
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  }, []);

  const formatBytes = useCallback((bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }, []);

  const getStatusCodeClass = useCallback((statusCode: number) => {
    if (statusCode >= 200 && statusCode < 300) return 'success';
    if (statusCode >= 400 && statusCode < 500) return 'clientError';
    if (statusCode >= 500) return 'serverError';
    return 'other';
  }, []);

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

  return {
    config,
    headers,
    response,
    error,
    loading,
    activeTab,
    activeCodeTab,
    generatedCode,
    codeLoading,
    variables,

    updateConfig,
    addHeader,
    removeHeader,
    updateHeaderKey,
    updateHeaderValue,
    prettifyJson,
    copyToClipboard,
    sendRequest,
    setActiveTab,
    setActiveCodeTab,

    formatBytes,
    getStatusCodeClass,
    replaceVariables,
  };
};
