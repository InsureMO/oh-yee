import { Button, Card, Empty } from '@rainbow-oh/yee-c';
import React from 'react';

export default () => {
  return (
    <Card>
      <Empty description="No members yet">
        <Button type="primary">Invite member</Button>
      </Empty>
    </Card>
  );
};
