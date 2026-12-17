import { JsonViewer } from '@rainbow-oh/yee-c';
import React from 'react';

export default () => {
  const data = {
    name: 'John Doe',
    age: 30,
    address: {
      street: '123 Main St',
      city: 'New York',
    },
    hobbies: ['reading', 'swimming', 'coding'],
  };

  return <JsonViewer data={data} showLineNumbers />;
};
