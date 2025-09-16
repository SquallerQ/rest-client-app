import React from 'react';
import { useTranslations } from 'next-intl';
import type { CodeSectionProps, CodeTab } from './CodeSection.types';
import styles from '../../RestClient.module.scss';

const CODE_TABS: ReadonlyArray<CodeTab> = [
  { key: 'curl', label: 'cURL' },
  { key: 'javascript', label: 'JavaScript' },
  { key: 'xhr', label: 'JavaScript (XHR)' },
  { key: 'python', label: 'Python' },
  { key: 'nodejs', label: 'Node.js' },
  { key: 'java', label: 'Java' },
  { key: 'csharp', label: 'C#' },
  { key: 'go', label: 'Go' },
] as const;

export const CodeSection: React.FC<CodeSectionProps> = ({
  config,
  activeCodeTab,
  generatedCode,
  codeLoading,
  setActiveCodeTab,
  copyToClipboard,
}) => {
  const t = useTranslations('rest');

  return (
    <section className={styles.codeSection}>
      <div className={styles.codeHeader}>
        <h3 className={styles.codeTitle}>{t('generatedCode')}</h3>
        <div className={styles.codeTabs}>
          {CODE_TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveCodeTab(key)}
              className={`${styles.codeTabButton} ${activeCodeTab === key ? styles.active : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {config.url ? (
        <div className={styles.codeBlock}>
          <button
            onClick={() => copyToClipboard(generatedCode)}
            className={styles.copyButton}
            disabled={codeLoading || !generatedCode}
          >
            {t('copyCode')}
          </button>
          <code className={styles.code}>
            {codeLoading ? 'Generating code...' : generatedCode || 'No code generated'}
          </code>
        </div>
      ) : (
        <div className={styles.noCode}>{t('insufficientData')}</div>
      )}
    </section>
  );
};
