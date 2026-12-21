import { Card, Empty } from '@rainbow-oh/yee-c';
import { Inbox } from 'lucide-react';
import React from 'react';

export default () => {
  return (
    <Card>
      <Empty
        image={<Inbox size={96} strokeWidth={1} absoluteStrokeWidth />}
        description="Custom image node"
      />
    </Card>
  );
};
