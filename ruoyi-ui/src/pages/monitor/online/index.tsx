import { PageContainer, ProTable, type ActionType, type ProColumns } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Popconfirm, Tag } from 'antd';
import React, { useRef } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';

/** 在线用户数据项 */
interface OnlineUserItem {
  tokenId: string;
  userName: string;
  deptName: string;
  ipaddr: string;
  loginLocation: string;
  browser: string;
  os: string;
  loginTime: string;
}

const OnlineUserPage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();

  const columns: ProColumns<OnlineUserItem>[] = [
    {
      title: '会话编号',
      dataIndex: 'tokenId',
      search: false,
      width: 200,
      ellipsis: true,
    },
    {
      title: '登录名称',
      dataIndex: 'userName',
      valueType: 'text',
      fieldProps: { placeholder: '请输入登录名称' },
    },
    {
      title: '部门名称',
      dataIndex: 'deptName',
      search: false,
      width: 120,
    },
    {
      title: '主机',
      dataIndex: 'ipaddr',
      valueType: 'text',
      fieldProps: { placeholder: '请输入主机地址' },
      width: 140,
    },
    {
      title: '登录地点',
      dataIndex: 'loginLocation',
      search: false,
      width: 160,
      ellipsis: true,
    },
    {
      title: '浏览器',
      dataIndex: 'browser',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '操作系统',
      dataIndex: 'os',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '登录时间',
      dataIndex: 'loginTime',
      valueType: 'dateTime',
      search: false,
      width: 180,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 90,
      fixed: 'right',
      render: (_, record) => [
        <Popconfirm
          key="forceLogout"
          title={`确认强退用户 ${record.userName}?`}
          onConfirm={async () => {
            try {
              await request(`/monitor/online/${record.tokenId}`, { method: 'DELETE' });
              message.success('强退成功');
              actionRef.current?.reload();
            } catch {
              // 错误由拦截器处理
            }
          }}
        >
          <a style={{ color: '#ff4d4f' }}>强退</a>
        </Popconfirm>,
      ],
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'monitor/online',
  });

  return (
    <PageContainer>
      <ProTable<OnlineUserItem>
        headerTitle="在线用户"
        actionRef={actionRef}
        rowKey="tokenId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/monitor/online/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
        }}
        pagination={{ defaultPageSize: 10 }}
        search={{ labelWidth: 'auto' }}
      />
    </PageContainer>
  );
};

export default OnlineUserPage;
