import { Card, Result } from '@rainbow-oh/yee-c';
import { SearchX } from 'lucide-react';
import React from 'react';

export default () => {
  return (
    <Card>
      <Result
        status="warning"
        icon={<SearchX size={64} strokeWidth={1} />}
        title="No policies match your filters"
        subTitle="Try adjusting or clearing the filters"
      />
    </Card>
  );
};
