import { DeleteOutlined, EditOutlined, PlusOutlined, SafetyCertificateOutlined, SearchOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormRadio, ProFormSelect, ProFormText, ProFormTreeSelect, ProTable } from '@ant-design/pro-components';
import { history, request } from '@umijs/max';
import { App, Button, Card, Col, Input, Popconfirm, Row, Tree } from 'antd';
import type { DataNode } from 'antd/es/tree';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import TableActions, { TableActionItem } from '@/components/TableActions';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toOptions, toValueEnum } from '@/utils/dict';

/** 用户列表查询参数 */
interface UserQueryParams {
  pageNum: number;
  pageSize: number;
  userName?: string;
  phonenumber?: string;
  status?: string;
  deptId?: number;
}

/** 用户数据类型 */
interface SysUser {
  userId: number;
  userName: string;
  nickName: string;
  deptName?: string;
  phonenumber?: string;
  status: string;
  createTime?: string;
  email?: string;
  sex?: string;
  remark?: string;
  deptId?: number;
  roleIds?: number[];
  postIds?: number[];
  password?: string;
}

/** 角色选项 */
interface SysRoleOption {
  roleId: number;
  roleName: string;
}

/** 岗位选项 */
interface SysPostOption {
  postId: number;
  postName: string;
}

/** 部门树节点 */
interface DeptTreeNode {
  id: number;
  label: string;
  children?: DeptTreeNode[];
}

/** 把 RuoYi 部门树转换为 antd Tree DataNode */
const toTreeData = (nodes: DeptTreeNode[]): DataNode[] =>
  nodes.map((n) => ({
    key: n.id,
    title: n.label,
    children: n.children ? toTreeData(n.children) : undefined,
  }));

/** 收集所有 key 用于"展开全部" */
const collectKeys = (nodes: DataNode[], acc: React.Key[] = []): React.Key[] => {
  nodes.forEach((n) => {
    acc.push(n.key);
    if (n.children) collectKeys(n.children, acc);
  });
  return acc;
};

/** 按搜索关键字过滤树 */
const filterTree = (nodes: DataNode[], kw: string): DataNode[] => {
  if (!kw) return nodes;
  const lower = kw.toLowerCase();
  const walk = (ns: DataNode[]): DataNode[] =>
    ns
      .map((n) => {
        const children = n.children ? walk(n.children) : [];
        const hit = String(n.title).toLowerCase().includes(lower);
        if (hit || children.length) {
          return { ...n, children: children.length ? children : undefined };
        }
        return null;
      })
      .filter(Boolean) as DataNode[];
  return walk(nodes);
};

const SystemUser: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysUser | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  // 字典：用户状态、性别
  const dict = useDict('sys_normal_disable', 'sys_user_sex');

  // 部门树相关
  const [deptTreeData, setDeptTreeData] = useState<DataNode[]>([]);
  const [deptKeyword, setDeptKeyword] = useState('');
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState<number | undefined>();

  // 表单可选项：角色、岗位
  const [roleOptions, setRoleOptions] = useState<{ label: string; value: number }[]>([]);
  const [postOptions, setPostOptions] = useState<{ label: string; value: number }[]>([]);

  /** 查询部门树 */
  const fetchDeptTree = async (): Promise<DeptTreeNode[]> => {
    const res = await request<any>('/system/user/deptTree', { method: 'GET' });
    return res.data || [];
  };

  // 加载部门树并默认全部展开
  useEffect(() => {
    fetchDeptTree().then((data) => {
      const tree = toTreeData(data);
      setDeptTreeData(tree);
      setExpandedKeys(collectKeys(tree));
    });
  }, []);

  const filteredTree = useMemo(() => filterTree(deptTreeData, deptKeyword), [deptTreeData, deptKeyword]);

  /**
   * 统一打开新增/修改弹窗
   * - 新增：GET /system/user/         返回 { roles, posts }
   * - 修改：GET /system/user/{userId} 返回 { user, roleIds, postIds, roles, posts }
   */
  const openUserModal = async (userId?: number) => {
    const url = userId ? `/system/user/${userId}` : '/system/user/';
    const res = await request<any>(url, { method: 'GET' });
    const data = res.data || {};
    const roles: SysRoleOption[] = data.roles || [];
    const posts: SysPostOption[] = data.posts || [];
    setRoleOptions(roles.map((r) => ({ label: r.roleName, value: r.roleId })));
    setPostOptions(posts.map((p) => ({ label: p.postName, value: p.postId })));
    if (userId) {
      setCurrentRow({
        ...(data.user || {}),
        roleIds: data.roleIds,
        postIds: data.postIds,
      });
    } else {
      setCurrentRow(undefined);
    }
    setModalVisible(true);
  };

  /** 提交表单 */
  const handleSubmit = async (values: any) => {
    const isEdit = !!currentRow;
    try {
      if (isEdit) {
        await request('/system/user', {
          method: 'PUT',
          data: { ...values, userId: currentRow!.userId },
        });
      } else {
        await request('/system/user', {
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

  /** 删除用户 */
  const handleDelete = async (userIds: string) => {
    try {
      await request(`/system/user/${userIds}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {
      // error handled by interceptor
    }
  };

  const columns: ProColumns<SysUser>[] = [
    { title: '用户名', dataIndex: 'userName', width: 130, ellipsis: true },
    { title: '昵称', dataIndex: 'nickName', width: 130, ellipsis: true },
    { title: '部门', dataIndex: 'deptName', width: 140, search: false, ellipsis: true },
    { title: '手机号', dataIndex: 'phonenumber', width: 130 },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_normal_disable),
      render: (_, record) => <DictTag dictType="sys_normal_disable" value={record.status} />,
    },
    { title: '创建时间', dataIndex: 'createTime', width: 170, search: false, valueType: 'dateTime' },
    {
      title: '操作',
      dataIndex: 'option',
      width: 180,
      valueType: 'option',
      fixed: 'right',
      render: (_, record) => {
        const actions: TableActionItem[] = [
          {
            key: 'edit',
            label: '修改',
            icon: <EditOutlined />,
            onClick: () => openUserModal(record.userId),
          },
          {
            key: 'delete',
            label: '删除',
            icon: <DeleteOutlined />,
            danger: true,
            confirm: { title: '确认删除该用户吗？' },
            onClick: () => handleDelete(String(record.userId)),
          },
          {
            key: 'authRole',
            label: '分配角色',
            icon: <SafetyCertificateOutlined />,
            onClick: () => history.push(`/system/user-auth/role/${record.userId}`),
          },
        ];
        return <TableActions actions={actions} max={2} />;
      },
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/user',
  });

  return (
    <PageContainer>
      <Row gutter={16} align="stretch" wrap={false}>
        <Col flex="240px">
          <Card
            title="部门列表"
            size="small"
            styles={{ body: { padding: 8 } }}
            style={{ height: '100%' }}
          >
            <Input
              placeholder="搜索部门"
              prefix={<SearchOutlined />}
              allowClear
              onChange={(e) => setDeptKeyword(e.target.value)}
              style={{ marginBottom: 8 }}
            />
            <Tree
              blockNode
              treeData={filteredTree}
              expandedKeys={expandedKeys}
              onExpand={(keys) => setExpandedKeys(keys)}
              selectedKeys={selectedDeptId !== undefined ? [selectedDeptId] : []}
              onSelect={(keys) => {
                const id = keys[0] as number | undefined;
                setSelectedDeptId(id);
                actionRef.current?.reload();
              }}
            />
          </Card>
        </Col>
        <Col flex="auto" style={{ minWidth: 0 }}>
          <ProTable<SysUser, UserQueryParams>
            headerTitle="用户管理"
            actionRef={actionRef}
            rowKey="userId"
            params={{ deptId: selectedDeptId }}
            rowSelection={{
              selectedRowKeys,
              onChange: (keys) => setSelectedRowKeys(keys as number[]),
            }}
            toolBarRender={() => [
              <Button
                key="add"
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => openUserModal()}
              >
                新增
              </Button>,
              selectedRowKeys.length > 0 ? (
                <Popconfirm
                  key="batchDelete"
                  title={`确认删除选中的 ${selectedRowKeys.length} 个用户吗？`}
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
                  window.open('/api/system/user/export');
                }}
              >
                导出
              </Button>,
            ]}
            request={async (params) => {
              const { current, pageSize, ...rest } = params;
              return request('/system/user/list', {
                method: 'GET',
                params: { pageNum: current, pageSize, ...rest },
              });
            }}
            columns={resizableColumns}
            components={components}
            scroll={scroll}
            search={{ labelWidth: 80 }}
          />
        </Col>
      </Row>

      <ModalForm
        title={currentRow ? '修改用户' : '新增用户'}
        open={modalVisible}
        onOpenChange={(open) => {
          if (!open) {
            setModalVisible(false);
            setCurrentRow(undefined);
          }
        }}
        initialValues={currentRow || { status: '0', sex: '0' }}
        modalProps={{ destroyOnHidden: true, width: 720 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormText
          name="userName"
          label="用户名"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入用户名' }]}
          placeholder="请输入用户名"
        />
        <ProFormText
          name="nickName"
          label="昵称"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入昵称' }]}
          placeholder="请输入昵称"
        />
        {!currentRow && (
          <ProFormText.Password
            name="password"
            label="密码"
            colProps={{ xs: 24, sm: 12 }}
            rules={[{ required: true, message: '请输入密码' }]}
            placeholder="请输入密码"
          />
        )}
        <ProFormText
          name="phonenumber"
          label="手机号"
          colProps={{ xs: 24, sm: 12 }}
          placeholder="请输入手机号"
        />
        <ProFormText
          name="email"
          label="邮箱"
          colProps={{ xs: 24, sm: 12 }}
          placeholder="请输入邮箱"
        />
        <ProFormTreeSelect
          name="deptId"
          label="所属部门"
          colProps={{ xs: 24, sm: 12 }}
          placeholder="请选择部门"
          request={async () => {
            const tree = await fetchDeptTree();
            const map = (nodes: DeptTreeNode[]): any[] =>
              nodes.map((node) => ({
                title: node.label,
                value: node.id,
                children: node.children ? map(node.children) : undefined,
              }));
            return map(tree);
          }}
          fieldProps={{ treeDefaultExpandAll: true }}
        />
        <ProFormSelect
          name="sex"
          label="性别"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_user_sex)}
        />
        <ProFormRadio.Group
          name="status"
          label="状态"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_normal_disable)}
        />
        <ProFormSelect
          name="postIds"
          label="所属岗位"
          colProps={{ xs: 24, sm: 12 }}
          mode="multiple"
          options={postOptions}
          placeholder="请选择岗位"
          fieldProps={{ allowClear: true }}
        />
        <ProFormSelect
          name="roleIds"
          label="所属角色"
          colProps={{ xs: 24, sm: 12 }}
          mode="multiple"
          options={roleOptions}
          rules={[{ required: true, message: '请选择角色' }]}
          placeholder="请选择角色"
          fieldProps={{ allowClear: true }}
        />
        <ProFormText name="remark" label="备注" colProps={{ span: 24 }} placeholder="请输入备注" />
      </ModalForm>
    </PageContainer>
  );
};

export default SystemUser;
