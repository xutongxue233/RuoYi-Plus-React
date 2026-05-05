import { DeleteOutlined, ClearOutlined } from '@ant-design/icons';
import { PageContainer, ProTable, type ActionType, type ProColumns } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toValueEnum } from '@/utils/dict';

/** 操作日志数据项 */
interface OperLogItem {
  operId: number;
  title: string;
  businessType: number;
  requestMethod: string;
  operName: string;
  operIp: string;
  status: number;
  operTime: string;
  jsonResult: string;
  errorMsg: string;
}

const OperLogPage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message, modal } = App.useApp();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const dict = useDict('sys_oper_type', 'sys_common_status');

  const columns: ProColumns<OperLogItem>[] = [
    {
      title: '日志编号',
      dataIndex: 'operId',
      search: false,
      width: 100,
    },
    {
      title: '系统模块',
      dataIndex: 'title',
      valueType: 'text',
      ellipsis: true,
      fieldProps: { placeholder: '请输入系统模块' },
    },
    {
      title: '操作类型',
      dataIndex: 'businessType',
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_oper_type),
      render: (_, record) => <DictTag dictType="sys_oper_type" value={record.businessType} />,
    },
    {
      title: '请求方式',
      dataIndex: 'requestMethod',
      search: false,
      width: 100,
    },
    {
      title: '操作人员',
      dataIndex: 'operName',
      valueType: 'text',
      fieldProps: { placeholder: '请输入操作人员' },
    },
    {
      title: '操作地址',
      dataIndex: 'operIp',
      search: false,
      width: 140,
    },
    {
      title: '操作状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_common_status),
      render: (_, record) => <DictTag dictType="sys_common_status" value={record.status} />,
    },
    {
      title: '操作时间',
      dataIndex: 'operTime',
      valueType: 'dateTime',
      search: false,
      width: 180,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 80,
      fixed: 'right',
      render: (_, record) => [
        <Popconfirm
          key="delete"
          title="确认删除此操作日志?"
          onConfirm={async () => {
            try {
              await request(`/monitor/operlog/${record.operId}`, { method: 'DELETE' });
              message.success('删除成功');
              actionRef.current?.reload();
            } catch {
              // 错误由拦截器处理
            }
          }}
        >
          <a style={{ color: '#ff4d4f' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/log',
  });

  return (
    <PageContainer>
      <ProTable<OperLogItem>
        headerTitle="操作日志"
        actionRef={actionRef}
        rowKey="operId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/monitor/operlog/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        toolBarRender={() => [
          selectedRowKeys.length > 0 && (
            <Popconfirm
              key="batchDelete"
              title={`确认删除选中的 ${selectedRowKeys.length} 条日志?`}
              onConfirm={async () => {
                try {
                  await request(`/monitor/operlog/${selectedRowKeys.join(',')}`, {
                    method: 'DELETE',
                  });
                  message.success('批量删除成功');
                  setSelectedRowKeys([]);
                  actionRef.current?.reload();
                } catch {
                  // 错误由拦截器处理
                }
              }}
            >
              <Button danger icon={<DeleteOutlined />}>
                批量删除
              </Button>
            </Popconfirm>
          ),
          <Popconfirm
            key="clear"
            title="确认清空所有操作日志?"
            onConfirm={async () => {
              try {
                await request('/monitor/operlog/clean', { method: 'DELETE' });
                message.success('清空成功');
                actionRef.current?.reload();
              } catch {
                // 错误由拦截器处理
              }
            }}
          >
            <Button danger icon={<ClearOutlined />}>
              清空
            </Button>
          </Popconfirm>,
        ]}
        pagination={{ defaultPageSize: 10 }}
        search={{ labelWidth: 'auto', collapsed: false }}
      />
    </PageContainer>
  );
};

export default OperLogPage;
