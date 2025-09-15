export type CodeTabType =
  | 'curl'
  | 'javascript'
  | 'python'
  | 'nodejs'
  | 'java'
  | 'csharp'
  | 'go'
  | 'xhr';

export type TabType = 'headers' | 'body';

export interface RestClientResponse {
  statusCode: number;
  statusText: string;
  responseBody: string;
  responseSize: number;
  duration: number;
  headers: Record<string, string>;
}

export interface RestClientError {
  message: string;
  code?: string;
  type: 'network' | 'cors' | 'timeout' | 'parse' | 'unknown';
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

export const HTTP_METHODS: HttpMethod[] = [
  'GET',
  'POST',
  'PUT',
  'DELETE',
  'PATCH',
  'HEAD',
  'OPTIONS',
];

export interface RestClientConfig {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body: string;
}

export interface RestClientProps {
  initialConfig?: Partial<RestClientConfig>;
}

export interface GeneratedCodeResponse {
  success: boolean;
  code: string;
  language: string;
  error?: string;
}

export interface ExecuteRequestResponse {
  success: boolean;
  response?: RestClientResponse;
  error?: {
    message: string;
    type: RestClientError['type'];
    duration?: number;
  };
}

export interface HeaderItem {
  id: string;
  key: string;
  value: string;
}
