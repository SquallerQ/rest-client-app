export interface User {
  id: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export interface ErrorDetails {
  message: string;
  code?: string;
  stack?: string;
}

export interface FirebaseError {
  code: string;
  message: string;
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

export interface RequestHistory {
  id: string;
  userId: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  response: {
    statusCode: number;
    responseBody: string;
    responseSize: number;
  };
  duration: number;
  requestSize: number;
  timestamp: string;
  errorDetails: ErrorDetails | null;
}
