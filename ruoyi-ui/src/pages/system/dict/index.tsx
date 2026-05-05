import { DeleteOutlined, EditOutlined, PlusOutlined, ProfileOutlined } from '@ant-design/icons';
import { PageContainer, ProTable, type ActionType, type ProColumns } from '@ant-design/pro-components';
import { request, history } from '@umijs/max';
import { App, Button } from 'antd';
import React, { useRef, useState } from 'react';
import DictForm from './components/DictForm';
import TableActions, { TableActionItem } from '@/components/TableActions';
import useResizableColumns from '@/hooks/useResizableColumns';

/** 字典类型数据项 */
interface DictTypeItem {
  dictId: number;
  dictName: string;
  dictType: string;
  remark: string;
  createTime: string;
}

const DictTypePage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState<DictTypeItem | undefined>();

  const columns: ProColumns<DictTypeItem>[] = [
    {
      title: '字典编号',
      dataIndex: 'dictId',
      search: false,
      width: 100,
    },
    {
      title: '字典名称',
      dataIndex: 'dictName',
      valueType: 'text',
      width: 180,
      ellipsis: true,
      fieldProps: { placeholder: '请输入字典名称' },
    },
    {
      title: '字典类型',
      dataIndex: 'dictType',
      valueType: 'text',
      width: 200,
      ellipsis: true,
      fieldProps: { placeholder: '请输入字典类型' },
      render: (_, record) => (
        <a
          onClick={() => {
            history.push(`/system/dict-data/index/${record.dictId}?dictType=${record.dictType}`);
          }}
        >
          {record.dictType}
        </a>
      ),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      search: false,
      width: 200,
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      search: false,
      width: 170,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      fixed: 'right',
      render: (_, record) => {
        const actions: TableActionItem[] = [
          {
            key: 'edit',
            label: '修改',
            icon: <EditOutlined />,
            onClick: () => {
              setCurrentRow(record);
              setFormOpen(true);
            },
          },
          {
            key: 'dictData',
            label: '字典数据',
            icon: <ProfileOutlined />,
            onClick: () =>
              history.push(`/system/dict-data/index/${record.dictId}?dictType=${record.dictType}`),
          },
          {
            key: 'delete',
            label: '删除',
            icon: <DeleteOutlined />,
            danger: true,
            confirm: { title: '确认删除此字典类型?' },
            onClick: async () => {
              try {
                await request(`/system/dict/type/${record.dictId}`, { method: 'DELETE' });
                message.success('删除成功');
                actionRef.current?.reload();
              } catch {
                // 错误由拦截器处理
              }
            },
          },
        ];
        return <TableActions actions={actions} max={3} />;
      },
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/dict',
  });

  return (
    <PageContainer>
      <ProTable<DictTypeItem>
        headerTitle="字典类型列表"
        actionRef={actionRef}
        rowKey="dictId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/system/dict/type/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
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
        ]}
        pagination={{ defaultPageSize: 10 }}
        search={{ labelWidth: 'auto' }}
      />

      <DictForm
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

export default DictTypePage;
