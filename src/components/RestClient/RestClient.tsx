'use client';

import React from 'react';
import { CodeSection } from './components/CodeSection/CodeSection';
import { RequestSection } from './components/RequestSection/RequestSection';
import { ResponseSection } from './components/ResponseSection/ResponseSection';
import { useRestClient } from './hooks/useRestClient';
import type { RestClientProps } from './types';
import styles from './RestClient.module.scss';

export const RestClient: React.FC<RestClientProps> = ({ initialConfig = {} }) => {
  const restClientState = useRestClient({ initialConfig });

  return (
    <main className={styles.main}>
      <div className={styles.restClient}>
        <RequestSection
          config={restClientState.config}
          headers={restClientState.headers}
          variables={restClientState.variables}
          activeTab={restClientState.activeTab}
          loading={restClientState.loading}
          replaceVariables={restClientState.replaceVariables}
          updateConfig={restClientState.updateConfig}
          addHeader={restClientState.addHeader}
          removeHeader={restClientState.removeHeader}
          updateHeaderKey={restClientState.updateHeaderKey}
          updateHeaderValue={restClientState.updateHeaderValue}
          prettifyJson={restClientState.prettifyJson}
          sendRequest={restClientState.sendRequest}
          setActiveTab={restClientState.setActiveTab}
        />

        <CodeSection
          config={restClientState.config}
          activeCodeTab={restClientState.activeCodeTab}
          generatedCode={restClientState.generatedCode}
          codeLoading={restClientState.codeLoading}
          setActiveCodeTab={restClientState.setActiveCodeTab}
          copyToClipboard={restClientState.copyToClipboard}
        />

        <ResponseSection
          response={restClientState.response}
          error={restClientState.error}
          formatBytes={restClientState.formatBytes}
          getStatusCodeClass={restClientState.getStatusCodeClass}
        />
      </div>
    </main>
  );
};
