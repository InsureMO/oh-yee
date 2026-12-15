import { Select } from '@rainbow-oh/yee-c';
import React from 'react';

const groupedOptions = [
  {
    label: 'Fruits',
    options: [
      { label: 'Apple', value: 'apple' },
      { label: 'Banana', value: 'banana' },
      { label: 'Orange', value: 'orange' },
    ],
  },
  {
    label: 'Vegetables',
    options: [
      { label: 'Carrot', value: 'carrot' },
      { label: 'Potato', value: 'potato' },
    ],
  },
];

export default () => (
  <Select
    options={groupedOptions}
    placeholder="Please select"
    style={{ width: 300 }}
  />
);
