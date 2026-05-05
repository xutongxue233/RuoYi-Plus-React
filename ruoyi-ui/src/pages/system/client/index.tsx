import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormDigit, ProFormSelect, ProFormText, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm, Switch } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toOptions, toValueEnum } from '@/utils/dict';

interface SysClient {
  id: number;
  clientId: string;
  clientKey: string;
  clientSecret: string;
  grantTypeList: string[];
  grantType: string;
  deviceType: string;
  activeTimeout: number;
  timeout: number;
  status: string;
}

const Client: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysClient | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const dict = useDict('sys_normal_disable', 'sys_grant_type', 'sys_device_type');

  const handleSubmit = async (values: any) => {
    try {
      const isEdit = !!currentRow;
      await request('/system/client', {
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
      await request(`/system/client/${ids}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const handleStatus = async (row: SysClient, checked: boolean) => {
    try {
      await request('/system/client/changeStatus', {
        method: 'PUT',
        data: { id: row.id, status: checked ? '0' : '1' },
      });
      message.success('修改状态成功');
      actionRef.current?.reload();
    } catch {}
  };

  const columns: ProColumns<SysClient>[] = [
    { title: '编号', dataIndex: 'id', width: 80, search: false },
    { title: '客户端 Key', dataIndex: 'clientKey', width: 130 },
    { title: '客户端 ID', dataIndex: 'clientId', width: 240, copyable: true, ellipsis: true, search: false },
    {
      title: '授权类型',
      dataIndex: 'grantType',
      width: 240,
      search: false,
      render: (_, r) => {
        const list = r.grantTypeList || r.grantType?.split(',') || [];
        return list.map((g) => <DictTag key={g} dictType="sys_grant_type" value={g} />);
      },
    },
    {
      title: '设备类型',
      dataIndex: 'deviceType',
      width: 100,
      search: false,
      render: (_, r) => <DictTag dictType="sys_device_type" value={r.deviceType} />,
    },
    { title: '活跃超时(s)', dataIndex: 'activeTimeout', width: 120, search: false },
    { title: '固定超时(s)', dataIndex: 'timeout', width: 120, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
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
              const res = await request<any>(`/system/client/${r.id}`, { method: 'GET' });
              setCurrentRow(res.data);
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
    storageKey: 'system/client',
  });

  return (
    <PageContainer>
      <ProTable<SysClient>
        actionRef={actionRef}
        rowKey="id"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request<any>('/system/client/list', {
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
        title={currentRow ? '修改客户端' : '新增客户端'}
        width={720}
        open={modalVisible}
        onOpenChange={(v) => {
          setModalVisible(v);
          if (!v) setCurrentRow(undefined);
        }}
        initialValues={
          currentRow
            ? { ...currentRow, grantTypeList: currentRow.grantType?.split(',') || currentRow.grantTypeList }
            : { status: '0', activeTimeout: 1800, timeout: 604800 }
        }
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={(values) =>
          handleSubmit({
            ...values,
            grantType: Array.isArray(values.grantTypeList) ? values.grantTypeList.join(',') : values.grantTypeList,
          })
        }
      >
        <ProFormText
          name="clientKey"
          label="客户端 Key"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="clientSecret"
          label="客户端密钥"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormSelect
          name="grantTypeList"
          label="授权类型"
          colProps={{ span: 24 }}
          mode="multiple"
          options={toOptions(dict.sys_grant_type)}
          rules={[{ required: true }]}
        />
        <ProFormSelect
          name="deviceType"
          label="设备类型"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_device_type)}
        />
        <ProFormSelect
          name="status"
          label="状态"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_normal_disable)}
        />
        <ProFormDigit
          name="activeTimeout"
          label="活跃超时(秒)"
          colProps={{ xs: 24, sm: 12 }}
          min={0}
        />
        <ProFormDigit
          name="timeout"
          label="固定超时(秒)"
          colProps={{ xs: 24, sm: 12 }}
          min={0}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default Client;
