'use client';
import { lazy, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ProtectedRoute } from '~/components/ProtectedRoute/ProtectedRoute';
import { HTTP_METHODS, RestClientConfig } from '~/types';

const RestClient = lazy(() =>
  import('~/components/RestClient/RestClient').then((module) => ({
    default: module.RestClient,
  })),
);

export default function RestClientPage() {
  const t = useTranslations('rest');
  const params = useParams();
  const searchParams = useSearchParams();

  const method = (params.method as string)?.toUpperCase() || 'GET';
  const encodedUrl = params.encodedUrl ? decodeURIComponent(params.encodedUrl as string) : '';
  const encodedBody = params.encodedBody
    ? decodeURIComponent(params.encodedBody as string)
    : btoa('{}');

  const safeMethod = HTTP_METHODS.includes(method as RestClientConfig['method'])
    ? (method as RestClientConfig['method'])
    : 'GET';

  let url = '';
  let body = '';

  const isValidBase64 = (str: string) => /^[A-Za-z0-9+/=]+$/.test(str);

  try {
    if (encodedUrl && isValidBase64(encodedUrl)) {
      url = atob(encodedUrl);
    } else {
      return;
    }

    if (encodedBody && encodedBody !== btoa('{}') && isValidBase64(encodedBody)) {
      const decodedBody = atob(encodedBody);
      if (decodedBody !== '{}') {
        body = decodedBody;
      }
    }
  } catch {
    url = '';
    body = '';
  }

  const headers: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    if (key && value) {
      headers[key] = decodeURIComponent(value);
    }
  });

  if (Object.keys(headers).length === 0) {
    headers['Content-Type'] = 'application/json';
  }

  const initialConfig: Partial<RestClientConfig> = {
    method: safeMethod,
    url,
    headers,
    body,
  };

  return (
    <ProtectedRoute>
      <div className="container">
        <h1>{t('title')}</h1>
        <Suspense fallback={<div>{t('loading')}</div>}>
          <RestClient initialConfig={initialConfig} />
        </Suspense>
      </div>
    </ProtectedRoute>
  );
}
