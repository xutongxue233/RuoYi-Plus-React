import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProForm, ProFormDigit, ProFormSelect, ProFormText, ProFormTreeSelect, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toOptions, toValueEnum } from '@/utils/dict';

/** 部门数据类型 */
interface SysDept {
  deptId: number;
  deptName: string;
  parentId: number;
  orderNum: number;
  leader?: string;
  phone?: string;
  email?: string;
  status: string;
  createTime?: string;
  children?: SysDept[];
}

const SystemDept: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysDept | undefined>();

  const dict = useDict('sys_normal_disable');

  /** 构建树形结构 */
  const buildTree = (list: any[], parentId: number = 0): any[] => {
    return list
      .filter((item: any) => item.parentId === parentId)
      .sort((a: any, b: any) => a.orderNum - b.orderNum)
      .map((item: any) => {
        const children = buildTree(list, item.deptId);
        return { ...item, children: children.length > 0 ? children : undefined };
      });
  };

  /** 提交表单 */
  const handleSubmit = async (values: any) => {
    const isEdit = !!currentRow;
    try {
      if (isEdit) {
        await request('/system/dept', {
          method: 'PUT',
          data: { ...values, deptId: currentRow!.deptId },
        });
      } else {
        await request('/system/dept', {
          method: 'POST',
          data: values,
        });
      }
      message.success(isEdit ? '修改成功' : '新增成功');
      setModalVisible(false);
      setCurrentRow(undefined);
      actionRef.current?.reload();
      return true;
    } catch {
      return false;
    }
  };

  /** 删除部门 */
  const handleDelete = async (deptId: number) => {
    try {
      await request(`/system/dept/${deptId}`, { method: 'DELETE' });
      message.success('删除成功');
      actionRef.current?.reload();
    } catch {
      // error handled by interceptor
    }
  };

  const columns: ProColumns<SysDept>[] = [
    {
      title: '部门名称',
      dataIndex: 'deptName',
      width: 200,
    },
    {
      title: '排序',
      dataIndex: 'orderNum',
      width: 80,
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_normal_disable),
      render: (_, record) => <DictTag dictType="sys_normal_disable" value={record.status} />,
    },
    {
      title: '负责人',
      dataIndex: 'leader',
      width: 100,
      search: false,
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      width: 130,
      search: false,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      width: 180,
      search: false,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 160,
      search: false,
      valueType: 'dateTime',
    },
    {
      title: '操作',
      dataIndex: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      render: (_, record) => [
        <Button
          key="add"
          type="link"
          size="small"
          icon={<PlusOutlined />}
          onClick={() => {
            setCurrentRow(undefined);
            setModalVisible(true);
          }}
        >
          新增
        </Button>,
        <Button
          key="edit"
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => {
            setCurrentRow(record);
            setModalVisible(true);
          }}
        >
          修改
        </Button>,
        <Popconfirm
          key="delete"
          title="确认删除该部门吗？"
          onConfirm={() => handleDelete(record.deptId)}
        >
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>,
      ],
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/dept',
  });

  return (
    <PageContainer>
      <ProTable<SysDept>
        headerTitle="部门管理"
        actionRef={actionRef}
        rowKey="deptId"
        search={false}
        pagination={false}
        expandable={{
          rowExpandable: (record) => !!record.children?.length,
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
          <Button
            key="refresh"
            onClick={() => actionRef.current?.reload()}
          >
            刷新
          </Button>,
        ]}
        request={async () => {
          const res = await request<any>('/system/dept/list', { method: 'GET' });
          const tree = buildTree(res.data || []);
          return { data: tree, total: tree.length, success: true };
        }}
        columns={resizableColumns}
        components={components}
        scroll={scroll}
      />

      <ModalForm
        title={currentRow ? '修改部门' : '新增部门'}
        open={modalVisible}
        onOpenChange={(open) => {
          if (!open) {
            setModalVisible(false);
            setCurrentRow(undefined);
          }
        }}
        initialValues={currentRow || { orderNum: 0, status: '0' }}
        modalProps={{ destroyOnHidden: true, width: 720 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormTreeSelect
          name="parentId"
          label="上级部门"
          colProps={{ span: 24 }}
          placeholder="请选择上级部门"
          request={async () => {
            const res = await request<any>('/system/dept/list', { method: 'GET' });
            return buildTree(res.data || []);
          }}
          fieldProps={{
            fieldNames: { label: 'deptName', value: 'deptId', children: 'children' },
            treeDefaultExpandAll: true,
          }}
        />
        <ProFormText
          name="deptName"
          label="部门名称"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入部门名称' }]}
          placeholder="请输入部门名称"
        />
        <ProFormDigit
          name="orderNum"
          label="显示排序"
          colProps={{ xs: 24, sm: 12 }}
          min={0}
          rules={[{ required: true, message: '请输入显示排序' }]}
        />
        <ProFormText name="leader" label="负责人" colProps={{ xs: 24, sm: 12 }} placeholder="请输入负责人" />
        <ProFormText name="phone" label="联系电话" colProps={{ xs: 24, sm: 12 }} placeholder="请输入联系电话" />
        <ProFormText name="email" label="邮箱" colProps={{ xs: 24, sm: 12 }} placeholder="请输入邮箱" />
        <ProFormSelect
          name="status"
          label="状态"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_normal_disable)}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default SystemDept;
