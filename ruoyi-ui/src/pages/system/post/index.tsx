import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProForm, ProFormDigit, ProFormSelect, ProFormText, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toOptions, toValueEnum } from '@/utils/dict';

/** 岗位数据类型 */
interface SysPost {
  postId: number;
  postCode: string;
  postName: string;
  postSort: number;
  status: string;
  createTime?: string;
  remark?: string;
}

const SystemPost: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysPost | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const dict = useDict('sys_normal_disable');

  /** 提交表单 */
  const handleSubmit = async (values: any) => {
    const isEdit = !!currentRow;
    try {
      if (isEdit) {
        await request('/system/post', {
          method: 'PUT',
          data: { ...values, postId: currentRow!.postId },
        });
      } else {
        await request('/system/post', {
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

  /** 删除岗位 */
  const handleDelete = async (postIds: string) => {
    try {
      await request(`/system/post/${postIds}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {
      // error handled by interceptor
    }
  };

  const columns: ProColumns<SysPost>[] = [
    {
      title: '岗位编号',
      dataIndex: 'postId',
      width: 100,
      search: false,
    },
    {
      title: '岗位编码',
      dataIndex: 'postCode',
      width: 150,
    },
    {
      title: '岗位名称',
      dataIndex: 'postName',
      width: 150,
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
          title="确认删除该岗位吗？"
          onConfirm={() => handleDelete(String(record.postId))}
        >
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>,
      ],
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/post',
  });

  return (
    <PageContainer>
      <ProTable<SysPost>
        headerTitle="岗位管理"
        actionRef={actionRef}
        rowKey="postId"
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
              title={`确认删除选中的 ${selectedRowKeys.length} 个岗位吗？`}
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
              window.open('/system/post/export');
            }}
          >
            导出
          </Button>,
        ]}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/system/post/list', {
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
        title={currentRow ? '修改岗位' : '新增岗位'}
        open={modalVisible}
        onOpenChange={(open) => {
          if (!open) {
            setModalVisible(false);
            setCurrentRow(undefined);
          }
        }}
        initialValues={currentRow || { postSort: 0, status: '0' }}
        modalProps={{ destroyOnHidden: true, width: 720 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormText
          name="postCode"
          label="岗位编码"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入岗位编码' }]}
          placeholder="请输入岗位编码"
        />
        <ProFormText
          name="postName"
          label="岗位名称"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入岗位名称' }]}
          placeholder="请输入岗位名称"
        />
        <ProFormDigit
          name="postSort"
          label="显示排序"
          colProps={{ xs: 24, sm: 12 }}
          min={0}
          rules={[{ required: true, message: '请输入显示排序' }]}
        />
        <ProFormSelect
          name="status"
          label="状态"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_normal_disable)}
        />
        <ProFormText name="remark" label="备注" colProps={{ span: 24 }} placeholder="请输入备注" />
      </ModalForm>
    </PageContainer>
  );
};

export default SystemPost;
