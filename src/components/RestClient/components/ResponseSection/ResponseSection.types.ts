import type { RestClientError, RestClientResponse } from '../../types';

export interface ResponseSectionProps {
  response: RestClientResponse | null;
  error: RestClientError | null;
  formatBytes: (bytes: number) => string;
  getStatusCodeClass: (statusCode: number) => string;
}
