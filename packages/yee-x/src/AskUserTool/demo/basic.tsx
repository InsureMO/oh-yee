import { AskUserTool } from '@rainbow-oh/yee-x';
import React from 'react';

export default function Basic() {
  return (
    <div
      style={{ width: 440, display: 'flex', flexDirection: 'column', gap: 16 }}
    >
      <AskUserTool
        questions={[
          {
            header: 'Region',
            question: 'Where should the job run?',
            options: [{ label: 'CN' }, { label: 'EU' }, { label: 'US' }],
          },
        ]}
        onSubmit={(answers) => console.log(answers)}
      />
      <AskUserTool
        questions={[
          {
            header: 'Auth method',
            question: 'How should the scheduled job authenticate?',
            allowOther: true,
            options: [
              {
                label: 'API key',
                description: 'Static key from the vault, rotated monthly',
              },
              {
                label: 'OAuth 2.0',
                description: 'Client-credentials flow against the IDP',
              },
              { label: 'Skip auth', description: 'Internal endpoint only' },
            ],
          },
          {
            header: 'Notifications',
            question: 'Which channels should receive failure alerts?',
            multiSelect: true,
            allowOther: true,
            options: [
              { label: 'Email', description: 'On-call mailing list' },
              { label: 'Webhook', description: 'POST to the ops gateway' },
              { label: 'SMS', description: 'Severity-1 incidents only' },
            ],
          },
        ]}
        onSubmit={(answers) => console.log(answers)}
      />
    </div>
  );
}
