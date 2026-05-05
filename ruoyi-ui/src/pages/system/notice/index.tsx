import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { PageContainer, ProTable, type ActionType, type ProColumns } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toValueEnum } from '@/utils/dict';
import NoticeForm from './components/NoticeForm';

/** 公告数据项 */
interface NoticeItem {
  noticeId: number;
  noticeTitle: string;
  noticeType: string;
  status: string;
  noticeContent: string;
  createBy: string;
  createTime: string;
}

const NoticePage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState<NoticeItem | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const dict = useDict('sys_notice_type', 'sys_notice_status');

  const columns: ProColumns<NoticeItem>[] = [
    {
      title: '公告编号',
      dataIndex: 'noticeId',
      search: false,
      width: 100,
    },
    {
      title: '公告标题',
      dataIndex: 'noticeTitle',
      valueType: 'text',
      ellipsis: true,
      fieldProps: { placeholder: '请输入公告标题' },
    },
    {
      title: '公告类型',
      dataIndex: 'noticeType',
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_notice_type),
      render: (_, record) => <DictTag dictType="sys_notice_type" value={record.noticeType} />,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_notice_status),
      render: (_, record) => <DictTag dictType="sys_notice_status" value={record.status} />,
    },
    {
      title: '创建者',
      dataIndex: 'createBy',
      search: false,
      width: 120,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      search: false,
      width: 180,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 160,
      fixed: 'right',
      render: (_, record) => [
        <a
          key="edit"
          onClick={() => {
            setCurrentRow(record);
            setFormOpen(true);
          }}
        >
          修改
        </a>,
        <Popconfirm
          key="delete"
          title="确认删除此公告?"
          onConfirm={async () => {
            try {
              await request(`/system/notice/${record.noticeId}`, { method: 'DELETE' });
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
    storageKey: 'system/notice',
  });

  return (
    <PageContainer>
      <ProTable<NoticeItem>
        headerTitle="公告列表"
        actionRef={actionRef}
        rowKey="noticeId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/system/notice/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              setFormOpen(true);
            }}
          >
            新增
          </Button>,
          selectedRowKeys.length > 0 && (
            <Popconfirm
              key="batchDelete"
              title={`确认删除选中的 ${selectedRowKeys.length} 条公告?`}
              onConfirm={async () => {
                try {
                  await request(`/system/notice/${selectedRowKeys.join(',')}`, {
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
        ]}
        pagination={{ defaultPageSize: 10 }}
        search={{ labelWidth: 'auto' }}
      />

      <NoticeForm
        open={formOpen}
        values={currentRow}
        onCancel={() => {
          setFormOpen(false);
          setCurrentRow(undefined);
        }}
        onSuccess={() => {
          setFormOpen(false);
          setCurrentRow(undefined);
          actionRef.current?.reload();
        }}
      />
    </PageContainer>
  );
};

export default NoticePage;
