import type { CodeTabType, RestClientConfig } from '../../types';

export interface CodeSectionProps {
  config: Omit<RestClientConfig, 'headers'>;
  activeCodeTab: CodeTabType;
  generatedCode: string;
  codeLoading: boolean;
  setActiveCodeTab: (tab: CodeTabType) => void;
  copyToClipboard: (text: string) => Promise<void>;
}

export interface CodeTab {
  key: CodeTabType;
  label: string;
}
