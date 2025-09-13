export interface ExecuteRequestBody {
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface ExecuteRequestResponse {
  statusCode: number;
  statusText: string;
  responseBody: string;
  responseSize: number;
  duration: number;
  headers: Record<string, string>;
}
