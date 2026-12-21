import { Button, Card, Result } from '@rainbow-oh/yee-c';
import React from 'react';

export default () => {
  return (
    <Card>
      <Result
        status="success"
        title="Payment successful"
        subTitle="The order will be shipped within 24 hours"
        extra={<Button type="primary">View order</Button>}
      />
    </Card>
  );
};
