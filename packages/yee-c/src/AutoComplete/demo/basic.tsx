import type { AutoCompleteOption } from '@rainbow-oh/yee-c';
import { AutoComplete } from '@rainbow-oh/yee-c';
import React, { useState } from 'react';

const cities: Array<AutoCompleteOption> = [
  { value: 'Beijing', label: '北京' },
  { value: 'Shanghai', label: '上海' },
  { value: 'Shenzhen', label: '深圳' },
  { value: 'Hangzhou', label: '杭州' },
];

export default () => {
  const [value, setValue] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div style={{ width: 300 }}>
      <AutoComplete
        value={value}
        placeholder="输入或选择城市"
        options={cities}
        onChange={(v) => setValue(v as string)}
        onSelect={(v) => setSelected(v)}
      />
      <p style={{ marginTop: 8 }}>
        当前值：{value || '-'}，选中：{selected ?? '-'}
      </p>
    </div>
  );
};
