export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];

export interface RestClientConfig {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body: string;
}

export interface HeaderItem {
  id: string;
  key: string;
  value: string;
}

export interface RestClientResponse {
  statusCode: number;
  statusText: string;
  responseBody: string;
  responseSize: number;
  duration: number;
}

export interface RestClientError {
  message: string;
  type: 'network' | 'cors' | 'timeout' | 'parse' | 'unknown';
}

export interface ExecuteRequestResponse {
  success: boolean;
  response?: RestClientResponse;
  error?: RestClientError;
}

export interface GeneratedCodeResponse {
  success: boolean;
  code: string;
  error?: string;
}

export type TabType = 'headers' | 'body';
export type CodeTabType =
  | 'curl'
  | 'javascript'
  | 'xhr'
  | 'python'
  | 'nodejs'
  | 'java'
  | 'csharp'
  | 'go';

export interface RestClientProps {
  initialConfig?: Partial<RestClientConfig>;
}
