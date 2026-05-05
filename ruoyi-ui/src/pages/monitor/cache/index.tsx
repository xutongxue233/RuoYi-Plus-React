import { ReloadOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Card, Col, Descriptions, Row, Statistic, Table } from 'antd';
import React, { useCallback, useEffect, useState } from 'react';

/** 缓存信息数据结构 */
interface CacheInfo {
  info: Record<string, string>;
  dbSize: number;
  commandStats: Array<{
    name: string;
    value: string;
  }>;
}

const CacheMonitor: React.FC = () => {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [cacheInfo, setCacheInfo] = useState<CacheInfo | null>(null);

  const fetchCacheInfo = useCallback(async () => {
    setLoading(true);
    try {
      const res = await request<CacheInfo>('/monitor/cache', { method: 'GET' });
      setCacheInfo(res.data as unknown as CacheInfo);
    } catch {
      // 错误由拦截器处理
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCacheInfo();
  }, [fetchCacheInfo]);

  if (!cacheInfo) {
    return (
      <PageContainer>
        <Card loading={loading} />
      </PageContainer>
    );
  }

  const { info, dbSize, commandStats } = cacheInfo;

  /** 基本信息项 */
  const basicInfoItems = [
    { label: 'Redis版本', value: info.redis_version },
    { label: '运行模式', value: info.redis_mode === 'standalone' ? '单机' : info.redis_mode },
    { label: '端口', value: info.tcp_port },
    { label: '客户端数', value: info.connected_clients },
    { label: '运行时长(天)', value: info.uptime_in_days },
    { label: '使用内存', value: info.used_memory_human },
    { label: '使用CPU', value: info.used_cpu_user_children },
    { label: '内存配置', value: info.maxmemory_human },
    { label: 'AOF是否开启', value: info.aof_enabled === '0' ? '否' : '是' },
    { label: 'RDB是否成功', value: info.rdb_last_bgsave_status },
    { label: 'Key数量', value: String(dbSize) },
    { label: '网络入口', value: info.instantaneous_input_kbps },
    { label: '网络出口', value: info.instantaneous_output_kbps },
  ];

  /** 命令统计表格列 */
  const commandColumns = [
    { title: '命令', dataIndex: 'name', key: 'name' },
    { title: '调用次数', dataIndex: 'value', key: 'value' },
  ];

  return (
    <PageContainer
      extra={
        <Button icon={<ReloadOutlined />} onClick={fetchCacheInfo} loading={loading}>
          刷新
        </Button>
      }
    >
      <Row gutter={[16, 16]}>
        {/* 基本信息 */}
        <Col xs={24} lg={12}>
          <Card title="基本信息" loading={loading}>
            <Descriptions column={1} size="small">
              {basicInfoItems.map((item) => (
                <Descriptions.Item key={item.label} label={item.label}>
                  {item.value ?? '-'}
                </Descriptions.Item>
              ))}
            </Descriptions>
          </Card>
        </Col>

        {/* 内存信息 & Key信息 */}
        <Col xs={24} lg={12}>
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <Card title="内存信息" loading={loading}>
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="峰值内存">
                    {info.used_memory_peak_human ?? '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="内存碎片率">
                    {info.mem_fragmentation_ratio ?? '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="内存消耗">
                    {info.used_memory_human ?? '-'}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
            <Col span={24}>
              <Card title="Key信息" loading={loading}>
                <Row gutter={16}>
                  <Col span={8}>
                    <Statistic title="Key总数" value={dbSize} />
                  </Col>
                  <Col span={8}>
                    <Statistic title="已过期" value={info.expired_keys ?? '-'} />
                  </Col>
                  <Col span={8}>
                    <Statistic title="最大内存" value={info.maxmemory_human ?? '-'} />
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </Col>

        {/* 命令统计 */}
        <Col span={24}>
          <Card title="命令统计" loading={loading}>
            <Table
              columns={commandColumns}
              dataSource={commandStats}
              rowKey="name"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default CacheMonitor;
