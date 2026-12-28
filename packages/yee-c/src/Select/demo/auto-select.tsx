import { Select } from '@rainbow-oh/yee-c';
import React from 'react';

export default () => {
  return (
    <Select
      autoSelectSingle
      allowClear
      style={{ width: 200 }}
      placeholder="Please select"
      options={[{ label: 'Default Corp (only)', value: 'default-corp' }]}
    />
  );
};
