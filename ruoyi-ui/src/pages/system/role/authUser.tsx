import { ArrowLeftOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, PageContainer, ProColumns, ProTable } from '@ant-design/pro-components';
import { history, request, useParams } from '@umijs/max';
import { App, Button, Modal, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';

interface SysUser {
  userId: number;
  userName: string;
  nickName: string;
  deptName?: string;
  phonenumber?: string;
  status: string;
  email?: string;
  createTime?: string;
}

const RoleAuthUser: React.FC = () => {
  const params = useParams();
  const roleId = Number(params.roleId || window.location.pathname.split('/').pop());
  const actionRef = useRef<ActionType>();
  const addRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [addSelected, setAddSelected] = useState<number[]>([]);

  const handleCancel = async (userId: number) => {
    try {
      await request('/system/role/authUser/cancel', {
        method: 'PUT',
        data: { userId, roleId },
      });
      message.success('取消授权成功');
      actionRef.current?.reload();
    } catch {}
  };

  const handleCancelAll = async () => {
    try {
      await request('/system/role/authUser/cancelAll', {
        method: 'PUT',
        params: { roleId, userIds: selectedRowKeys.join(',') },
      });
      message.success('批量取消成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const handleSelectAll = async () => {
    try {
      await request('/system/role/authUser/selectAll', {
        method: 'PUT',
        params: { roleId, userIds: addSelected.join(',') },
      });
      message.success('授权成功');
      setAddSelected([]);
      setAddOpen(false);
      actionRef.current?.reload();
    } catch {}
  };

  const userColumns: ProColumns<SysUser>[] = [
    { title: '用户账号', dataIndex: 'userName', width: 130, ellipsis: true },
    { title: '用户昵称', dataIndex: 'nickName', width: 130, ellipsis: true },
    { title: '邮箱', dataIndex: 'email', width: 180, search: false, ellipsis: true },
    { title: '手机号', dataIndex: 'phonenumber', width: 130, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      search: false,
      render: (_, r) => (r.status === '0' ? <Tag color="success">正常</Tag> : <Tag color="error">停用</Tag>),
    },
    { title: '创建时间', dataIndex: 'createTime', width: 170, search: false },
  ];

  const allocatedColumns: ProColumns<SysUser>[] = [
    ...userColumns,
    {
      title: '操作',
      width: 110,
      search: false,
      fixed: 'right',
      render: (_, r) => (
        <Popconfirm title="确认取消该用户的授权？" onConfirm={() => handleCancel(r.userId)}>
          <Button type="link" danger size="small" icon={<DeleteOutlined />}>
            取消授权
          </Button>
        </Popconfirm>
      ),
    },
  ];

  const allocated = useResizableColumns(allocatedColumns, {
    storageKey: 'system/role/authUser-allocated',
  });
  const unallocated = useResizableColumns(userColumns, {
    storageKey: 'system/role/authUser-unallocated',
  });

  return (
    <PageContainer
      header={{
        title: '分配用户',
        extra: [
          <Button key="back" icon={<ArrowLeftOutlined />} onClick={() => history.back()}>
            返回
          </Button>,
        ],
      }}
    >
      <ProTable<SysUser>
        actionRef={actionRef}
        rowKey="userId"
        columns={allocated.columns}
        components={allocated.components}
        scroll={allocated.scroll}
        request={async (qp) => {
          const { current, pageSize, ...rest } = qp;
          const res = await request<any>('/system/role/authUser/allocatedList', {
            method: 'GET',
            params: { roleId, pageNum: current, pageSize, ...rest },
          });
          return res;
        }}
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
              setAddSelected([]);
              setAddOpen(true);
            }}
          >
            添加用户
          </Button>,
          <Popconfirm
            key="cancelAll"
            title={`确认取消选中 ${selectedRowKeys.length} 个用户的授权？`}
            disabled={!selectedRowKeys.length}
            onConfirm={handleCancelAll}
          >
            <Button danger disabled={!selectedRowKeys.length}>
              批量取消
            </Button>
          </Popconfirm>,
        ]}
      />

      <Modal
        title="添加用户"
        open={addOpen}
        width={900}
        onCancel={() => setAddOpen(false)}
        onOk={handleSelectAll}
        okButtonProps={{ disabled: !addSelected.length }}
      >
        <ProTable<SysUser>
          actionRef={addRef}
          rowKey="userId"
          search={{ labelWidth: 100 }}
          columns={unallocated.columns}
          components={unallocated.components}
          scroll={unallocated.scroll}
          request={async (qp) => {
            const { current, pageSize, ...rest } = qp;
            const res = await request<any>('/system/role/authUser/unallocatedList', {
              method: 'GET',
              params: { roleId, pageNum: current, pageSize, ...rest },
            });
            return res;
          }}
          rowSelection={{
            selectedRowKeys: addSelected,
            onChange: (keys) => setAddSelected(keys as number[]),
          }}
          toolBarRender={false}
        />
      </Modal>
    </PageContainer>
  );
};

export default RoleAuthUser;
