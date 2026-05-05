import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormRadio, ProFormText, ProFormTextArea, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm, Switch, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';

interface SysOssConfig {
  ossConfigId: number;
  configKey: string;
  accessKey: string;
  secretKey: string;
  bucketName: string;
  prefix: string;
  endpoint: string;
  domain: string;
  isHttps: string;
  region: string;
  status: string;
  ext1: string;
  remark: string;
  accessPolicy: string;
}

const OssConfig: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysOssConfig | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const handleSubmit = async (values: any) => {
    try {
      const isEdit = !!currentRow;
      await request('/resource/oss/config', {
        method: isEdit ? 'PUT' : 'POST',
        data: isEdit ? { ...values, ossConfigId: currentRow!.ossConfigId } : values,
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
      await request(`/resource/oss/config/${ids}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const handleStatus = async (row: SysOssConfig, checked: boolean) => {
    try {
      await request('/resource/oss/config/changeStatus', {
        method: 'PUT',
        data: { ossConfigId: row.ossConfigId, status: checked ? '0' : '1' },
      });
      message.success('修改状态成功');
      actionRef.current?.reload();
    } catch {}
  };

  const columns: ProColumns<SysOssConfig>[] = [
    { title: '编号', dataIndex: 'ossConfigId', width: 80, search: false },
    { title: '配置 Key', dataIndex: 'configKey', width: 130 },
    { title: 'Bucket', dataIndex: 'bucketName', width: 140 },
    { title: 'Endpoint', dataIndex: 'endpoint', width: 220, ellipsis: true, search: false },
    { title: 'Region', dataIndex: 'region', width: 120, search: false },
    {
      title: 'HTTPS',
      dataIndex: 'isHttps',
      width: 80,
      search: false,
      render: (_, r) => (r.isHttps === 'Y' ? <Tag color="green">是</Tag> : <Tag>否</Tag>),
    },
    {
      title: '默认',
      dataIndex: 'status',
      width: 80,
      search: false,
      render: (_, r) => (
        <Switch checked={r.status === '0'} onChange={(c) => handleStatus(r, c)} />
      ),
    },
    { title: '备注', dataIndex: 'remark', width: 180, ellipsis: true, search: false },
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
              const res = await request<any>(`/resource/oss/config/${r.ossConfigId}`, { method: 'GET' });
              setCurrentRow(res.data);
              setModalVisible(true);
            }}
          >
            修改
          </Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(String(r.ossConfigId))}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/oss/config',
  });

  return (
    <PageContainer>
      <ProTable<SysOssConfig>
        actionRef={actionRef}
        rowKey="ossConfigId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request<any>('/resource/oss/config/list', {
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
        title={currentRow ? '修改 OSS 配置' : '新增 OSS 配置'}
        width={720}
        open={modalVisible}
        onOpenChange={(v) => {
          setModalVisible(v);
          if (!v) setCurrentRow(undefined);
        }}
        initialValues={
          currentRow || { isHttps: 'N', status: '1', accessPolicy: '1' }
        }
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormText
          name="configKey"
          label="配置 Key"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="bucketName"
          label="Bucket 名称"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="accessKey"
          label="AccessKey"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="secretKey"
          label="SecretKey"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="endpoint"
          label="访问站点"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true }]}
        />
        <ProFormText name="domain" label="自定义域名" colProps={{ xs: 24, sm: 12 }} />
        <ProFormText name="prefix" label="前缀" colProps={{ xs: 24, sm: 12 }} />
        <ProFormText name="region" label="区域" colProps={{ xs: 24, sm: 12 }} />
        <ProFormRadio.Group
          name="isHttps"
          label="是否 HTTPS"
          colProps={{ xs: 24, sm: 12 }}
          options={[
            { label: '是', value: 'Y' },
            { label: '否', value: 'N' },
          ]}
        />
        <ProFormRadio.Group
          name="accessPolicy"
          label="桶权限"
          colProps={{ xs: 24, sm: 12 }}
          options={[
            { label: 'private', value: '0' },
            { label: 'public', value: '1' },
            { label: 'custom', value: '2' },
          ]}
        />
        <ProFormTextArea name="remark" label="备注" colProps={{ span: 24 }} />
      </ModalForm>
    </PageContainer>
  );
};

export default OssConfig;
