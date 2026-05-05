import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormDigit, ProFormText, ProFormTreeSelect, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';

interface TestTree {
  id: number;
  parentId: number;
  deptId: number;
  userId: number;
  treeName: string;
  createTime: string;
  children?: TestTree[];
}

const Tree: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<TestTree | undefined>();

  const handleSubmit = async (values: any) => {
    try {
      const isEdit = !!currentRow;
      await request('/demo/tree', {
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

  const handleDelete = async (id: number) => {
    try {
      await request(`/demo/tree/${id}`, { method: 'DELETE' });
      message.success('删除成功');
      actionRef.current?.reload();
    } catch {}
  };

  const buildTree = (list: TestTree[]): TestTree[] => {
    const map = new Map<number, TestTree>();
    list.forEach((n) => map.set(n.id, { ...n, children: [] }));
    const roots: TestTree[] = [];
    map.forEach((n) => {
      if (n.parentId && map.has(n.parentId)) {
        map.get(n.parentId)!.children!.push(n);
      } else {
        roots.push(n);
      }
    });
    const cleanup = (ns: TestTree[]) =>
      ns.forEach((n) => {
        if (!n.children?.length) delete (n as any).children;
        else cleanup(n.children);
      });
    cleanup(roots);
    return roots;
  };

  const fetchTreeForSelect = async () => {
    const res = await request<any>('/demo/tree/list', { method: 'GET' });
    const tree = buildTree(res.data || []);
    const map = (ns: TestTree[]): any[] =>
      ns.map((n) => ({ title: n.treeName, value: n.id, children: n.children ? map(n.children) : undefined }));
    return [{ title: '主类目', value: 0, children: map(tree) }];
  };

  const columns: ProColumns<TestTree>[] = [
    { title: '节点名', dataIndex: 'treeName', width: 240 },
    { title: 'ID', dataIndex: 'id', width: 90, search: false },
    { title: '父 ID', dataIndex: 'parentId', width: 90, search: false },
    { title: '创建时间', dataIndex: 'createTime', width: 170, search: false },
    {
      title: '操作',
      width: 200,
      fixed: 'right',
      search: false,
      render: (_, r) => (
        <>
          <Button
            type="link"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow({ parentId: r.id } as any);
              setModalVisible(true);
            }}
          >
            新增子级
          </Button>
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
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(r.id)}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'demo/tree',
  });

  return (
    <PageContainer>
      <ProTable<TestTree>
        actionRef={actionRef}
        rowKey="id"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        pagination={false}
        expandable={{
          rowExpandable: (record) => !!record.children?.length,
        }}
        request={async (params) => {
          const res = await request<any>('/demo/tree/list', { method: 'GET', params });
          const list = res.data || [];
          return { data: buildTree(list), total: list.length, success: true };
        }}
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
        ]}
      />

      <ModalForm
        title={currentRow?.id ? '修改节点' : '新增节点'}
        width={640}
        open={modalVisible}
        onOpenChange={(v) => {
          setModalVisible(v);
          if (!v) setCurrentRow(undefined);
        }}
        initialValues={currentRow || { parentId: 0 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormTreeSelect
          name="parentId"
          label="父节点"
          colProps={{ span: 24 }}
          request={fetchTreeForSelect}
          fieldProps={{ treeDefaultExpandAll: true }}
        />
        <ProFormText
          name="treeName"
          label="节点名称"
          colProps={{ span: 24 }}
          rules={[{ required: true }]}
        />
        <ProFormDigit name="deptId" label="部门 ID" colProps={{ xs: 24, sm: 12 }} />
        <ProFormDigit name="userId" label="用户 ID" colProps={{ xs: 24, sm: 12 }} />
      </ModalForm>
    </PageContainer>
  );
};

export default Tree;
