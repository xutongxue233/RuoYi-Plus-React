import { PageContainer } from '@ant-design/pro-components';
import React from 'react';

/**
 * Spring Boot Admin 监控页 - iframe 内嵌
 * 后端默认地址: http://localhost:9090/admin
 */
const Admin: React.FC = () => {
  return (
    <PageContainer ghost>
      <iframe
        title="Admin 监控"
        src="http://localhost:9090/admin"
        style={{ width: '100%', height: 'calc(100vh - 160px)', border: 0 }}
      />
    </PageContainer>
  );
};

export default Admin;
