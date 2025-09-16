import type { HeaderItem, RestClientConfig, TabType } from '../../types';

export interface RequestSectionProps {
  config: Omit<RestClientConfig, 'headers'>;
  headers: HeaderItem[];
  variables: Array<{ name: string; value: string }>;
  activeTab: TabType;
  loading: boolean;
  replaceVariables: (text: string) => string;
  updateConfig: (updates: Partial<Omit<RestClientConfig, 'headers'>>) => void;
  addHeader: () => void;
  removeHeader: (id: string) => void;
  updateHeaderKey: (id: string, key: string) => void;
  updateHeaderValue: (id: string, value: string) => void;
  prettifyJson: () => void;
  sendRequest: () => Promise<void>;
  setActiveTab: (tab: TabType) => void;
}
