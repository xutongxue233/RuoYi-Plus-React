import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormDatePicker, ProFormDigit, ProFormSelect, ProFormText, ProFormTextArea, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm, Switch } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toValueEnum } from '@/utils/dict';

interface SysTenant {
  id: number;
  tenantId: string;
  contactUserName: string;
  contactPhone: string;
  companyName: string;
  licenseNumber: string;
  address: string;
  domain: string;
  intro: string;
  remark: string;
  packageId: number;
  expireTime: string;
  accountCount: number;
  status: string;
}

const Tenant: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message, modal } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysTenant | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);
  const [packageOpts, setPackageOpts] = useState<{ label: string; value: number }[]>([]);

  const dict = useDict('sys_normal_disable');

  useEffect(() => {
    request<any>('/system/tenant/package/selectList', { method: 'GET' }).then((res) => {
      setPackageOpts(
        (res.data || []).map((p: any) => ({ label: p.packageName, value: p.packageId })),
      );
    });
  }, []);

  const handleSubmit = async (values: any) => {
    try {
      const isEdit = !!currentRow;
      await request('/system/tenant', {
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
      await request(`/system/tenant/${ids}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const handleStatus = async (row: SysTenant, checked: boolean) => {
    try {
      await request('/system/tenant/changeStatus', {
        method: 'PUT',
        data: { id: row.id, status: checked ? '0' : '1' },
      });
      message.success('修改状态成功');
      actionRef.current?.reload();
    } catch {}
  };

  const handleSync = (row: SysTenant) => {
    modal.confirm({
      title: `同步租户 ${row.companyName} 的套餐菜单？`,
      onOk: async () => {
        try {
          await request(`/system/tenant/syncTenantPackage`, {
            method: 'GET',
            params: { tenantId: row.tenantId, packageId: row.packageId },
          });
          message.success('同步成功');
        } catch {}
      },
    });
  };

  const columns: ProColumns<SysTenant>[] = [
    { title: '编号', dataIndex: 'id', width: 80, search: false },
    { title: '租户编号', dataIndex: 'tenantId', width: 100, copyable: true },
    { title: '企业名称', dataIndex: 'companyName', width: 180 },
    { title: '联系人', dataIndex: 'contactUserName', width: 110 },
    { title: '联系电话', dataIndex: 'contactPhone', width: 130, search: false },
    { title: '账号数量', dataIndex: 'accountCount', width: 90, search: false },
    { title: '过期时间', dataIndex: 'expireTime', width: 130, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_normal_disable),
      render: (_, r) =>
        r.tenantId === '000000' ? '默认租户' : <Switch checked={r.status === '0'} onChange={(c) => handleStatus(r, c)} />,
    },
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
            icon={<EditOutlined />}
            onClick={async () => {
              const res = await request<any>(`/system/tenant/${r.id}`, { method: 'GET' });
              setCurrentRow(res.data);
              setModalVisible(true);
            }}
          >
            修改
          </Button>
          <Button type="link" size="small" onClick={() => handleSync(r)}>
            同步
          </Button>
          {r.tenantId !== '000000' && (
            <Popconfirm title="确认删除？" onConfirm={() => handleDelete(String(r.id))}>
              <Button type="link" danger size="small" icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          )}
        </>
      ),
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/tenant',
  });

  return (
    <PageContainer>
      <ProTable<SysTenant>
        actionRef={actionRef}
        rowKey="id"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request<any>('/system/tenant/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
          return res;
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys as number[]),
          getCheckboxProps: (r: any) => ({ disabled: r.tenantId === '000000' }),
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
        title={currentRow ? '修改租户' : '新增租户'}
        width={720}
        open={modalVisible}
        onOpenChange={(v) => {
          setModalVisible(v);
          if (!v) setCurrentRow(undefined);
        }}
        initialValues={currentRow || { status: '0', accountCount: -1 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormText
          name="companyName"
          label="企业名称"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="contactUserName"
          label="联系人"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="contactPhone"
          label="联系电话"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="licenseNumber"
          label="社会信用代码"
          colProps={{ xs: 24, sm: 12 }}
        />
        <ProFormText name="domain" label="域名" colProps={{ xs: 24, sm: 12 }} />
        <ProFormSelect
          name="packageId"
          label="租户套餐"
          colProps={{ xs: 24, sm: 12 }}
          options={packageOpts}
          rules={[{ required: !currentRow }]}
        />
        <ProFormDigit
          name="accountCount"
          label="账号数量"
          colProps={{ xs: 24, sm: 12 }}
          min={-1}
          fieldProps={{ precision: 0 }}
          extra="-1 表示不限制"
        />
        <ProFormDatePicker
          name="expireTime"
          label="过期时间"
          colProps={{ xs: 24, sm: 12 }}
        />
        <ProFormText name="address" label="地址" colProps={{ span: 24 }} />
        <ProFormTextArea name="intro" label="企业简介" colProps={{ span: 24 }} />
        <ProFormTextArea name="remark" label="备注" colProps={{ span: 24 }} />
      </ModalForm>
    </PageContainer>
  );
};

export default Tenant;
