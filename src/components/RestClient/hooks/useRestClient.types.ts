import type {
  CodeTabType,
  HeaderItem,
  RestClientConfig,
  RestClientError,
  RestClientResponse,
  TabType,
} from '../types';

export interface UseRestClientProps {
  initialConfig?: Partial<RestClientConfig>;
}

export interface UseRestClientReturn {
  config: Omit<RestClientConfig, 'headers'>;
  headers: HeaderItem[];
  response: RestClientResponse | null;
  error: RestClientError | null;
  loading: boolean;
  activeTab: TabType;
  activeCodeTab: CodeTabType;
  generatedCode: string;
  codeLoading: boolean;
  variables: Array<{ name: string; value: string }>;

  updateConfig: (updates: Partial<Omit<RestClientConfig, 'headers'>>) => void;
  addHeader: () => void;
  removeHeader: (id: string) => void;
  updateHeaderKey: (id: string, newKey: string) => void;
  updateHeaderValue: (id: string, value: string) => void;
  prettifyJson: () => void;
  copyToClipboard: (text: string) => Promise<void>;
  sendRequest: () => Promise<void>;
  setActiveTab: (tab: TabType) => void;
  setActiveCodeTab: (tab: CodeTabType) => void;

  formatBytes: (bytes: number) => string;
  getStatusCodeClass: (statusCode: number) => string;
  replaceVariables: (text: string) => string;
}
