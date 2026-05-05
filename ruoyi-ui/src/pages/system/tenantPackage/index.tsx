import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormText, ProFormTextArea, ProFormTreeSelect, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm, Switch } from 'antd';
import React, { useRef, useState } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toValueEnum } from '@/utils/dict';

interface SysTenantPackage {
  packageId: number;
  packageName: string;
  menuIds: string;
  remark: string;
  menuCheckStrictly: boolean;
  status: string;
}

interface MenuTreeNode {
  id: number;
  label: string;
  children?: MenuTreeNode[];
}

const TenantPackage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysTenantPackage | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const dict = useDict('sys_normal_disable');

  const fetchMenuTree = async () => {
    const res = await request<any>('/system/menu/treeselect', { method: 'GET' });
    const map = (list: any[]): any[] =>
      (list || []).map((n) => ({ title: n.label, value: n.id, children: n.children ? map(n.children) : undefined }));
    return map(res.data || []);
  };

  const handleSubmit = async (values: any) => {
    try {
      const isEdit = !!currentRow;
      const data = {
        ...values,
        menuIds: Array.isArray(values.menuIds) ? values.menuIds.join(',') : values.menuIds,
      };
      await request('/system/tenant/package', {
        method: isEdit ? 'PUT' : 'POST',
        data: isEdit ? { ...data, packageId: currentRow!.packageId } : data,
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
      await request(`/system/tenant/package/${ids}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const handleStatus = async (row: SysTenantPackage, checked: boolean) => {
    try {
      await request('/system/tenant/package/changeStatus', {
        method: 'PUT',
        data: { packageId: row.packageId, status: checked ? '0' : '1' },
      });
      message.success('修改状态成功');
      actionRef.current?.reload();
    } catch {}
  };

  const columns: ProColumns<SysTenantPackage>[] = [
    { title: '编号', dataIndex: 'packageId', width: 90, search: false },
    { title: '套餐名称', dataIndex: 'packageName', width: 200 },
    { title: '备注', dataIndex: 'remark', width: 240, ellipsis: true, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_normal_disable),
      render: (_, r) => <Switch checked={r.status === '0'} onChange={(c) => handleStatus(r, c)} />,
    },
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
            onClick={async () => {
              const res = await request<any>(`/system/tenant/package/${r.packageId}`, { method: 'GET' });
              const data = res.data;
              if (typeof data?.menuIds === 'string') {
                data.menuIds = data.menuIds.split(',').filter(Boolean).map(Number);
              }
              setCurrentRow(data);
              setModalVisible(true);
            }}
          >
            修改
          </Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(String(r.packageId))}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/tenantPackage',
  });

  return (
    <PageContainer>
      <ProTable<SysTenantPackage>
        actionRef={actionRef}
        rowKey="packageId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request<any>('/system/tenant/package/list', {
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
        title={currentRow ? '修改租户套餐' : '新增租户套餐'}
        width={640}
        open={modalVisible}
        onOpenChange={(v) => {
          setModalVisible(v);
          if (!v) setCurrentRow(undefined);
        }}
        initialValues={currentRow || { status: '0', menuCheckStrictly: true }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        onFinish={handleSubmit}
      >
        <ProFormText name="packageName" label="套餐名称" rules={[{ required: true }]} />
        <ProFormTreeSelect
          name="menuIds"
          label="关联菜单"
          request={fetchMenuTree}
          fieldProps={{ multiple: true, treeCheckable: true, treeDefaultExpandAll: false, showCheckedStrategy: 'SHOW_ALL' }}
        />
        <ProFormTextArea name="remark" label="备注" />
      </ModalForm>
    </PageContainer>
  );
};

export default TenantPackage;
