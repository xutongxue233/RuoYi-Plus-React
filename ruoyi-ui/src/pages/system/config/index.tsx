import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProForm, ProFormRadio, ProFormText, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toOptions, toValueEnum } from '@/utils/dict';

/** 参数配置数据类型 */
interface SysConfig {
  configId: number;
  configName: string;
  configKey: string;
  configValue: string;
  configType: string;
  createTime?: string;
  remark?: string;
}

const SystemConfig: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysConfig | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const dict = useDict('sys_yes_no');

  /** 提交表单 */
  const handleSubmit = async (values: any) => {
    const isEdit = !!currentRow;
    try {
      if (isEdit) {
        await request('/system/config', {
          method: 'PUT',
          data: { ...values, configId: currentRow!.configId },
        });
      } else {
        await request('/system/config', {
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

  /** 删除配置 */
  const handleDelete = async (configIds: string) => {
    try {
      await request(`/system/config/${configIds}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {
      // error handled by interceptor
    }
  };

  const columns: ProColumns<SysConfig>[] = [
    {
      title: '参数编号',
      dataIndex: 'configId',
      width: 100,
      search: false,
    },
    {
      title: '参数名称',
      dataIndex: 'configName',
      width: 180,
    },
    {
      title: '参数键名',
      dataIndex: 'configKey',
      width: 180,
    },
    {
      title: '参数键值',
      dataIndex: 'configValue',
      width: 180,
      search: false,
    },
    {
      title: '系统内置',
      dataIndex: 'configType',
      width: 100,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_yes_no),
      render: (_, record) => <DictTag dictType="sys_yes_no" value={record.configType} />,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      width: 180,
      search: false,
      ellipsis: true,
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
      width: 160,
      valueType: 'option',
      fixed: 'right',
      render: (_, record) => [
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
          title="确认删除该配置吗？"
          onConfirm={() => handleDelete(String(record.configId))}
        >
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>,
      ],
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/config',
  });

  return (
    <PageContainer>
      <ProTable<SysConfig>
        headerTitle="参数设置"
        actionRef={actionRef}
        rowKey="configId"
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys as number[]),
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
          selectedRowKeys.length > 0 ? (
            <Popconfirm
              key="batchDelete"
              title={`确认删除选中的 ${selectedRowKeys.length} 个配置吗？`}
              onConfirm={() => handleDelete(selectedRowKeys.join(','))}
            >
              <Button danger icon={<DeleteOutlined />}>
                批量删除
              </Button>
            </Popconfirm>
          ) : null,
          <Button
            key="export"
            onClick={() => {
              window.open('/system/config/export');
            }}
          >
            导出
          </Button>,
        ]}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/system/config/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
        }}
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        search={{ labelWidth: 100 }}
      />

      <ModalForm
        title={currentRow ? '修改参数' : '新增参数'}
        open={modalVisible}
        onOpenChange={(open) => {
          if (!open) {
            setModalVisible(false);
            setCurrentRow(undefined);
          }
        }}
        initialValues={currentRow || { configType: 'Y' }}
        modalProps={{ destroyOnHidden: true, width: 720 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormText
          name="configName"
          label="参数名称"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入参数名称' }]}
          placeholder="请输入参数名称"
        />
        <ProFormText
          name="configKey"
          label="参数键名"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入参数键名' }]}
          placeholder="请输入参数键名"
        />
        <ProFormText
          name="configValue"
          label="参数键值"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入参数键值' }]}
          placeholder="请输入参数键值"
        />
        <ProFormRadio.Group
          name="configType"
          label="系统内置"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_yes_no)}
        />
        <ProFormText name="remark" label="备注" colProps={{ span: 24 }} placeholder="请输入备注" />
      </ModalForm>
    </PageContainer>
  );
};

export default SystemConfig;
