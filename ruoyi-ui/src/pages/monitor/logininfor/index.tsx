import { DeleteOutlined, UnlockOutlined } from '@ant-design/icons';
import { ActionType, PageContainer, ProColumns, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toValueEnum } from '@/utils/dict';

interface SysLogininfor {
  infoId: number;
  userName: string;
  clientKey: string;
  deviceType: string;
  status: string;
  ipaddr: string;
  loginLocation: string;
  browser: string;
  os: string;
  msg: string;
  loginTime: string;
}

const Logininfor: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message, modal } = App.useApp();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const dict = useDict('sys_common_status', 'sys_device_type');

  const handleDelete = async (ids: string) => {
    try {
      await request(`/monitor/logininfor/${ids}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const handleClean = () => {
    modal.confirm({
      title: '确认清空',
      content: '确定要清空所有登录日志吗？此操作不可恢复。',
      onOk: async () => {
        try {
          await request('/monitor/logininfor/clean', { method: 'DELETE' });
          message.success('清空成功');
          actionRef.current?.reload();
        } catch {}
      },
    });
  };

  const handleUnlock = async (userName: string) => {
    try {
      await request(`/monitor/logininfor/unlock/${userName}`, { method: 'GET' });
      message.success(`账号 ${userName} 解锁成功`);
    } catch {}
  };

  const columns: ProColumns<SysLogininfor>[] = [
    { title: '访问编号', dataIndex: 'infoId', width: 100, search: false },
    { title: '用户账号', dataIndex: 'userName', width: 120 },
    { title: '客户端', dataIndex: 'clientKey', width: 100, search: false },
    {
      title: '设备类型',
      dataIndex: 'deviceType',
      width: 100,
      search: false,
      render: (_, r) => <DictTag dictType="sys_device_type" value={r.deviceType} />,
    },
    { title: '登录地址', dataIndex: 'ipaddr', width: 130 },
    { title: '登录地点', dataIndex: 'loginLocation', width: 150, search: false },
    { title: '浏览器', dataIndex: 'browser', width: 130, search: false },
    { title: '操作系统', dataIndex: 'os', width: 130, search: false },
    {
      title: '登录状态',
      dataIndex: 'status',
      width: 90,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_common_status),
      render: (_, r) => <DictTag dictType="sys_common_status" value={r.status} />,
    },
    { title: '操作信息', dataIndex: 'msg', width: 180, search: false, ellipsis: true },
    {
      title: '登录日期',
      dataIndex: 'loginTime',
      width: 170,
      valueType: 'dateTimeRange',
      search: { transform: (v: any) => ({ params: { beginTime: v?.[0], endTime: v?.[1] } }) },
      render: (_, r) => r.loginTime,
    },
    {
      title: '操作',
      width: 130,
      fixed: 'right',
      search: false,
      render: (_, r) => (
        <>
          <Button
            type="link"
            size="small"
            icon={<UnlockOutlined />}
            onClick={() => handleUnlock(r.userName)}
          >
            解锁
          </Button>
          <Popconfirm title={`确认删除？`} onConfirm={() => handleDelete(String(r.infoId))}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'monitor/logininfor',
  });

  return (
    <PageContainer>
      <ProTable<SysLogininfor>
        actionRef={actionRef}
        rowKey="infoId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request<any>('/monitor/logininfor/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
          return res;
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys as number[]),
        }}
        toolBarRender={() => [
          <Popconfirm
            key="batchDel"
            title={`确认删除 ${selectedRowKeys.length} 条记录？`}
            disabled={!selectedRowKeys.length}
            onConfirm={() => handleDelete(selectedRowKeys.join(','))}
          >
            <Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length}>
              批量删除
            </Button>
          </Popconfirm>,
          <Button key="clean" danger onClick={handleClean}>
            清空
          </Button>,
        ]}
      />
    </PageContainer>
  );
};

export default Logininfor;
