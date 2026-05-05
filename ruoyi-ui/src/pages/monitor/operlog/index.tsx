import { DeleteOutlined } from '@ant-design/icons';
import { ActionType, PageContainer, ProColumns, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toValueEnum } from '@/utils/dict';

interface SysOperLog {
  operId: number;
  title: string;
  businessType: number;
  method: string;
  requestMethod: string;
  operatorType: number;
  operName: string;
  deptName: string;
  operUrl: string;
  operIp: string;
  operLocation: string;
  operParam: string;
  jsonResult: string;
  status: number;
  errorMsg: string;
  operTime: string;
  costTime: number;
}

const OperLog: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message, modal } = App.useApp();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const dict = useDict('sys_oper_type', 'sys_common_status');

  const handleDelete = async (operIds: string) => {
    try {
      await request(`/monitor/operlog/${operIds}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const handleClean = () => {
    modal.confirm({
      title: '确认清空',
      content: '确定要清空所有操作日志吗？此操作不可恢复。',
      onOk: async () => {
        try {
          await request('/monitor/operlog/clean', { method: 'DELETE' });
          message.success('清空成功');
          actionRef.current?.reload();
        } catch {}
      },
    });
  };

  const columns: ProColumns<SysOperLog>[] = [
    { title: '日志编号', dataIndex: 'operId', width: 80, search: false },
    { title: '系统模块', dataIndex: 'title', width: 120 },
    {
      title: '操作类型',
      dataIndex: 'businessType',
      width: 100,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_oper_type),
      render: (_, r) => <DictTag dictType="sys_oper_type" value={r.businessType} />,
    },
    { title: '请求方式', dataIndex: 'requestMethod', width: 100, search: false },
    { title: '操作人员', dataIndex: 'operName', width: 120 },
    { title: '操作地址', dataIndex: 'operIp', width: 130, search: false },
    { title: '操作地点', dataIndex: 'operLocation', width: 140, search: false },
    {
      title: '操作状态',
      dataIndex: 'status',
      width: 90,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_common_status),
      render: (_, r) => <DictTag dictType="sys_common_status" value={r.status} />,
    },
    {
      title: '操作日期',
      dataIndex: 'operTime',
      width: 170,
      valueType: 'dateTimeRange',
      search: { transform: (v: any) => ({ params: { beginTime: v?.[0], endTime: v?.[1] } }) },
      render: (_, r) => r.operTime,
    },
    { title: '消耗时间', dataIndex: 'costTime', width: 100, search: false, render: (_, r) => `${r.costTime} ms` },
    {
      title: '操作',
      width: 90,
      fixed: 'right',
      search: false,
      render: (_, r) => (
        <Popconfirm title={`确认删除日志 ${r.operId}？`} onConfirm={() => handleDelete(String(r.operId))}>
          <Button type="link" danger size="small" icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>
      ),
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'monitor/operlog',
  });

  return (
    <PageContainer>
      <ProTable<SysOperLog>
        actionRef={actionRef}
        rowKey="operId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request<any>('/monitor/operlog/list', {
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

export default OperLog;
