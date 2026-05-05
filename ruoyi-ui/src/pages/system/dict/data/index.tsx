import { PlusOutlined } from '@ant-design/icons';
import { PageContainer, ProTable, type ActionType, type ProColumns } from '@ant-design/pro-components';
import { request, useSearchParams } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import DictDataForm from './components/DictDataForm';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toValueEnum } from '@/utils/dict';

/** 字典数据项 */
interface DictDataItem {
  dictCode: number;
  dictLabel: string;
  dictValue: string;
  dictSort: number;
  dictType: string;
  isDefault: string;
  remark: string;
}

const DictDataPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const dictType = searchParams.get('dictType') || '';
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState<DictDataItem | undefined>();

  const dict = useDict('sys_yes_no');

  const columns: ProColumns<DictDataItem>[] = [
    {
      title: '字典编码',
      dataIndex: 'dictCode',
      search: false,
      width: 100,
    },
    {
      title: '字典标签',
      dataIndex: 'dictLabel',
      valueType: 'text',
    },
    {
      title: '字典键值',
      dataIndex: 'dictValue',
      valueType: 'text',
      search: false,
    },
    {
      title: '字典排序',
      dataIndex: 'dictSort',
      valueType: 'digit',
      search: false,
      width: 100,
    },
    {
      title: '是否默认',
      dataIndex: 'isDefault',
      valueType: 'select',
      width: 100,
      search: false,
      valueEnum: toValueEnum(dict.sys_yes_no),
      render: (_, record) => <DictTag dictType="sys_yes_no" value={record.isDefault} />,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      search: false,
      ellipsis: true,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 160,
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
          title="确认删除此字典数据?"
          onConfirm={async () => {
            try {
              await request(`/system/dict/data/${record.dictCode}`, { method: 'DELETE' });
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
    storageKey: 'system/dict/data',
  });

  return (
    <PageContainer>
      <ProTable<DictDataItem>
        headerTitle="字典数据列表"
        actionRef={actionRef}
        rowKey="dictCode"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        params={{ dictType }}
        request={async (params) => {
          const { current, pageSize, dictType: dt, ...rest } = params;
          return request('/system/dict/data/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, dictType: dt, ...rest },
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

      <DictDataForm
        open={formOpen}
        dictType={dictType}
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

export default DictDataPage;
