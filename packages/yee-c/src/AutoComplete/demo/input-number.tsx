import type { AutoCompleteOption } from '@rainbow-oh/yee-c';
import { AutoComplete, InputNumber } from '@rainbow-oh/yee-c';
import React, { useState } from 'react';

const rates: Array<AutoCompleteOption> = [
  { value: 'All', label: 'All' },
  { value: '0.05', label: '5%' },
  { value: '0.10', label: '10%' },
  { value: '0.15', label: '15%' },
  { value: '0.20', label: '20%' },
];

export default () => {
  const [rate, setRate] = useState<number | 'All' | null>(null);

  return (
    <div style={{ width: 300 }}>
      <AutoComplete
        value={rate}
        options={rates}
        onChange={(v) => setRate(v as number | 'All' | null)}
        textToValue={(text) =>
          text === 'All' ? 'All' : text === '' ? null : Number(text)
        }
      >
        <InputNumber placeholder="All 或输入费率" />
      </AutoComplete>
      <p style={{ marginTop: 8 }}>当前值：{rate ?? '-'}</p>
    </div>
  );
};
