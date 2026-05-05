import { PageContainer } from '@ant-design/pro-components';
import React from 'react';

/**
 * SnailJob 任务调度中心 - iframe 内嵌
 * 后端默认地址: http://localhost:17888 (snailjob.server.host:port)
 */
const SnailJob: React.FC = () => {
  return (
    <PageContainer ghost>
      <iframe
        title="任务调度中心"
        src="http://localhost:17888"
        style={{ width: '100%', height: 'calc(100vh - 160px)', border: 0 }}
      />
    </PageContainer>
  );
};

export default SnailJob;
