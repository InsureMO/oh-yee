import { Card, Result } from '@rainbow-oh/yee-c';
import React from 'react';

export default () => {
  return (
    <Card>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Result status="success" title="Success" />
        <Result status="error" title="Error" />
        <Result status="info" title="Info" />
        <Result status="warning" title="Warning" />
        <Result status="403" title="403" subTitle="No permission" />
        <Result status="404" title="404" subTitle="Page not found" />
        <Result status="500" title="500" subTitle="Server error" />
      </div>
    </Card>
  );
};
