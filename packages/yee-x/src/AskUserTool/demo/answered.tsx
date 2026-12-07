import { AskUserTool } from '@rainbow-oh/yee-x';
import type { AskUserAnswers } from '@rainbow-oh/yee-x';
import React, { useState } from 'react';

export default function Answered() {
  const [answered, setAnswered] = useState<AskUserAnswers | null>({
    deploy: 'blue-green',
    windows: ['weekend', 'holidays'],
  });

  return (
    <div
      style={{ width: 440, display: 'flex', flexDirection: 'column', gap: 16 }}
    >
      <AskUserTool
        questions={[
          {
            key: 'deploy',
            header: 'Strategy',
            question: 'Which deployment strategy should the pipeline use?',
            options: [
              { label: 'Rolling update' },
              { label: 'Blue-green' },
              { label: 'Canary' },
            ],
          },
          {
            key: 'windows',
            header: 'Windows',
            question: 'When may the pipeline deploy without approval?',
            multiSelect: true,
            options: [
              { label: 'Weekdays' },
              { label: 'Weekend' },
              { label: 'Holidays' },
            ],
          },
        ]}
        answered={answered}
        onUndo={() => setAnswered(null)}
      />
      <button
        type="button"
        onClick={() => setAnswered(answered ? null : { deploy: 'canary' })}
      >
        Toggle answered
      </button>
    </div>
  );
}
