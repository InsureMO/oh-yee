import { Card, Result } from '@rainbow-oh/yee-c';
import React from 'react';

export default () => {
  return (
    <Card>
      <Result
        status="error"
        title="Submission failed"
        subTitle="Please check the network connection and try again"
      >
        <div>
          <p>Request ID: 20261221-015832-a4f3</p>
          <p>Error code: POLICY_DUPLICATE_SUBMIT</p>
        </div>
      </Result>
    </Card>
  );
};
