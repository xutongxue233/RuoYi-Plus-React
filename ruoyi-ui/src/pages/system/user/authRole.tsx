import { ArrowLeftOutlined } from '@ant-design/icons';
import { PageContainer, ProDescriptions } from '@ant-design/pro-components';
import { history, request, useSearchParams } from '@umijs/max';
import { App, Button, Card, Space, Spin, Table, Tag } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';

interface SysRole {
  roleId: number;
  roleName: string;
  roleKey: string;
  roleSort: number;
  status: string;
  flag?: boolean;
}

interface SysUser {
  userId: number;
  userName: string;
  nickName: string;
  email?: string;
  phonenumber?: string;
}

const UserAuthRole: React.FC = () => {
  const [params] = useSearchParams();
  const userId = Number(params.get('userId') || window.location.pathname.split('/').pop());
  const { message } = App.useApp();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<SysUser | null>(null);
  const [roles, setRoles] = useState<SysRole[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(userId)) return;
    setLoading(true);
    request<any>(`/system/user/authRole/${userId}`, { method: 'GET' })
      .then((res) => {
        setUser(res.data?.user || null);
        const rs: SysRole[] = res.data?.roles || [];
        setRoles(rs);
        setSelectedRoleIds(rs.filter((r) => r.flag).map((r) => r.roleId));
      })
      .finally(() => setLoading(false));
  }, [userId]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await request('/system/user/authRole', {
        method: 'PUT',
        params: { userId, roleIds: selectedRoleIds.join(',') },
      });
      message.success('授权成功');
      history.back();
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  const columns = useMemo(
    () => [
      { title: '角色编号', dataIndex: 'roleId', width: 100 },
      { title: '角色名称', dataIndex: 'roleName', width: 200, ellipsis: true },
      { title: '权限字符', dataIndex: 'roleKey', width: 200, ellipsis: true },
      {
        title: '状态',
        dataIndex: 'status',
        width: 100,
        render: (s: string) => (s === '0' ? <Tag color="success">正常</Tag> : <Tag color="error">停用</Tag>),
      },
    ],
    [],
  );

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns as any, {
    storageKey: 'system/user/authRole',
  });

  return (
    <PageContainer
      header={{
        title: '分配角色',
        extra: [
          <Button key="back" icon={<ArrowLeftOutlined />} onClick={() => history.back()}>
            返回
          </Button>,
        ],
      }}
    >
      <Spin spinning={loading}>
        {user && (
          <Card style={{ marginBottom: 16 }}>
            <ProDescriptions column={2}>
              <ProDescriptions.Item label="用户账号">{user.userName}</ProDescriptions.Item>
              <ProDescriptions.Item label="用户昵称">{user.nickName}</ProDescriptions.Item>
              <ProDescriptions.Item label="手机号">{user.phonenumber || '-'}</ProDescriptions.Item>
              <ProDescriptions.Item label="邮箱">{user.email || '-'}</ProDescriptions.Item>
            </ProDescriptions>
          </Card>
        )}

        <Card title="角色信息">
          <Table<SysRole>
            rowKey="roleId"
            columns={resizableColumns as any}
            components={components}
            dataSource={roles}
            scroll={scroll}
            rowSelection={{
              selectedRowKeys: selectedRoleIds,
              onChange: (keys) => setSelectedRoleIds(keys as number[]),
            }}
            pagination={false}
          />
          <Space style={{ marginTop: 16 }}>
            <Button type="primary" loading={submitting} onClick={handleSubmit}>
              提交
            </Button>
            <Button onClick={() => history.back()}>取消</Button>
          </Space>
        </Card>
      </Spin>
    </PageContainer>
  );
};

export default UserAuthRole;
