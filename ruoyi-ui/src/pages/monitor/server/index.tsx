import { ReloadOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Card, Col, Descriptions, Progress, Row, Space, Statistic, Table, Tag } from 'antd';
import React, { useCallback, useEffect, useState } from 'react';

/** 服务器信息数据结构 */
interface ServerInfo {
  cpu: {
    cpuNum: number;
    used: number;
    sys: number;
    free: number;
  };
  mem: {
    total: number;
    used: number;
    free: number;
    usage: number;
  };
  sys: {
    computerName: string;
    osName: string;
    osArch: string;
    userDir: string;
  };
  jvm: {
    name: string;
    version: string;
    total: number;
    max: number;
    used: number;
    free: number;
    usage: number;
    home: string;
    startTime: string;
    runTime: string;
  };
  sysFiles: Array<{
    dirName: string;
    sysTypeName: string;
    typeName: string;
    total: string;
    free: string;
    used: string;
    usage: number;
  }>;
}

const ServerMonitor: React.FC = () => {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);

  const fetchServerInfo = useCallback(async () => {
    setLoading(true);
    try {
      const res = await request<ServerInfo>('/monitor/server', { method: 'GET' });
      setServerInfo(res.data as unknown as ServerInfo);
    } catch {
      // 错误由拦截器处理
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServerInfo();
  }, [fetchServerInfo]);

  if (!serverInfo) {
    return (
      <PageContainer>
        <Card loading={loading} />
      </PageContainer>
    );
  }

  const { cpu, mem, sys, jvm, sysFiles } = serverInfo;

  /** 磁盘表格列 */
  const diskColumns = [
    { title: '盘符路径', dataIndex: 'dirName', key: 'dirName' },
    { title: '文件系统', dataIndex: 'sysTypeName', key: 'sysTypeName' },
    { title: '盘符类型', dataIndex: 'typeName', key: 'typeName' },
    { title: '总大小', dataIndex: 'total', key: 'total' },
    { title: '可用大小', dataIndex: 'free', key: 'free' },
    { title: '已用大小', dataIndex: 'used', key: 'used' },
    {
      title: '已用百分比',
      dataIndex: 'usage',
      key: 'usage',
      render: (val: number) => (
        <Progress
          percent={val}
          size="small"
          status={val > 90 ? 'exception' : val > 70 ? 'active' : 'normal'}
          style={{ width: 120 }}
        />
      ),
    },
  ];

  return (
    <PageContainer
      extra={
        <Button icon={<ReloadOutlined />} onClick={fetchServerInfo} loading={loading}>
          刷新
        </Button>
      }
    >
      <Row gutter={[16, 16]}>
        {/* CPU信息 */}
        <Col xs={24} lg={12}>
          <Card title="CPU信息" loading={loading}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="核心数">{cpu.cpuNum}</Descriptions.Item>
              <Descriptions.Item label="用户使用率">{cpu.used}%</Descriptions.Item>
              <Descriptions.Item label="系统使用率">{cpu.sys}%</Descriptions.Item>
              <Descriptions.Item label="当前空闲率">{cpu.free}%</Descriptions.Item>
            </Descriptions>
            <div style={{ marginTop: 16 }}>
              <div style={{ marginBottom: 8 }}>CPU使用率</div>
              <Progress
                percent={cpu.used}
                status={cpu.used > 90 ? 'exception' : cpu.used > 70 ? 'active' : 'normal'}
              />
            </div>
          </Card>
        </Col>

        {/* 内存信息 */}
        <Col xs={24} lg={12}>
          <Card title="内存信息" loading={loading}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="总内存">{mem.total} GB</Descriptions.Item>
              <Descriptions.Item label="已用内存">{mem.used} GB</Descriptions.Item>
              <Descriptions.Item label="剩余内存">{mem.free} GB</Descriptions.Item>
              <Descriptions.Item label="使用率">{mem.usage}%</Descriptions.Item>
            </Descriptions>
            <div style={{ marginTop: 16 }}>
              <div style={{ marginBottom: 8 }}>内存使用率</div>
              <Progress
                percent={mem.usage}
                status={mem.usage > 90 ? 'exception' : mem.usage > 70 ? 'active' : 'normal'}
              />
            </div>
          </Card>
        </Col>

        {/* 服务器信息 */}
        <Col xs={24} lg={12}>
          <Card title="服务器信息" loading={loading}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="服务器名称">{sys.computerName}</Descriptions.Item>
              <Descriptions.Item label="操作系统">{sys.osName}</Descriptions.Item>
              <Descriptions.Item label="系统架构">{sys.osArch}</Descriptions.Item>
              <Descriptions.Item label="项目路径">{sys.userDir}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Java虚拟机信息 */}
        <Col xs={24} lg={12}>
          <Card title="Java虚拟机信息" loading={loading}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="JVM名称">{jvm.name}</Descriptions.Item>
              <Descriptions.Item label="JVM版本">{jvm.version}</Descriptions.Item>
              <Descriptions.Item label="初始内存">{jvm.total} MB</Descriptions.Item>
              <Descriptions.Item label="最大内存">{jvm.max} MB</Descriptions.Item>
              <Descriptions.Item label="已用内存">{jvm.used} MB</Descriptions.Item>
              <Descriptions.Item label="剩余内存">{jvm.free} MB</Descriptions.Item>
              <Descriptions.Item label="使用率">{jvm.usage}%</Descriptions.Item>
              <Descriptions.Item label="安装路径">{jvm.home}</Descriptions.Item>
              <Descriptions.Item label="启动时间">{jvm.startTime}</Descriptions.Item>
              <Descriptions.Item label="运行时长">{jvm.runTime}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* 磁盘状态 */}
        <Col span={24}>
          <Card title="磁盘状态" loading={loading}>
            <Table
              columns={diskColumns}
              dataSource={sysFiles}
              rowKey="dirName"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default ServerMonitor;
