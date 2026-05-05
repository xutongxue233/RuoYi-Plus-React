import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormDigit, ProFormText, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';

interface TestDemo {
  id: number;
  deptId: number;
  userId: number;
  orderNum: number;
  testKey: string;
  value: string;
  createTime: string;
}

const Demo: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<TestDemo | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const handleSubmit = async (values: any) => {
    try {
      const isEdit = !!currentRow;
      await request('/demo/demo', {
        method: isEdit ? 'PUT' : 'POST',
        data: isEdit ? { ...values, id: currentRow!.id } : values,
      });
      message.success(isEdit ? '修改成功' : '新增成功');
      setModalVisible(false);
      setCurrentRow(undefined);
      actionRef.current?.reload();
      return true;
    } catch {
      return false;
    }
  };

  const handleDelete = async (ids: string) => {
    try {
      await request(`/demo/demo/${ids}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const columns: ProColumns<TestDemo>[] = [
    { title: '主键', dataIndex: 'id', width: 90, search: false },
    { title: '部门 ID', dataIndex: 'deptId', width: 100, search: false },
    { title: '用户 ID', dataIndex: 'userId', width: 100, search: false },
    { title: '排序号', dataIndex: 'orderNum', width: 90, search: false },
    { title: '键', dataIndex: 'testKey', width: 160 },
    { title: '值', dataIndex: 'value', width: 240, ellipsis: true },
    { title: '创建时间', dataIndex: 'createTime', width: 170, search: false },
    {
      title: '操作',
      width: 140,
      fixed: 'right',
      search: false,
      render: (_, r) => (
        <>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setCurrentRow(r);
              setModalVisible(true);
            }}
          >
            修改
          </Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(String(r.id))}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'demo/demo',
  });

  return (
    <PageContainer>
      <ProTable<TestDemo>
        actionRef={actionRef}
        rowKey="id"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request<any>('/demo/demo/page', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
          return res;
        }}
        rowSelection={{ selectedRowKeys, onChange: (keys) => setSelectedRowKeys(keys as number[]) }}
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              setModalVisible(true);
            }}
          >
            新增
          </Button>,
          <Popconfirm
            key="batchDel"
            title={`确认删除选中的 ${selectedRowKeys.length} 项？`}
            disabled={!selectedRowKeys.length}
            onConfirm={() => handleDelete(selectedRowKeys.join(','))}
          >
            <Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length}>
              批量删除
            </Button>
          </Popconfirm>,
        ]}
      />

      <ModalForm
        title={currentRow ? '修改测试数据' : '新增测试数据'}
        width={720}
        open={modalVisible}
        onOpenChange={(v) => {
          setModalVisible(v);
          if (!v) setCurrentRow(undefined);
        }}
        initialValues={currentRow || { orderNum: 0 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormDigit name="deptId" label="部门 ID" colProps={{ xs: 24, sm: 12 }} />
        <ProFormDigit name="userId" label="用户 ID" colProps={{ xs: 24, sm: 12 }} />
        <ProFormDigit name="orderNum" label="排序号" colProps={{ xs: 24, sm: 12 }} />
        <ProFormText
          name="testKey"
          label="键"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText name="value" label="值" colProps={{ span: 24 }} />
      </ModalForm>
    </PageContainer>
  );
};

export default Demo;
