import { DeleteOutlined, EditOutlined, PlusOutlined, SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormDependency, ProFormDigit, ProFormRadio, ProFormSelect, ProFormText, ProFormTreeSelect, ProTable } from '@ant-design/pro-components';
import { history, request } from '@umijs/max';
import { App, Button, Popconfirm, TreeSelect } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import TableActions, { TableActionItem } from '@/components/TableActions';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toOptions, toValueEnum } from '@/utils/dict';

/** 角色数据类型 */
interface SysRole {
  roleId: number;
  roleName: string;
  roleKey: string;
  roleSort: number;
  status: string;
  createTime?: string;
  remark?: string;
  menuIds?: number[];
  menuCheckStrictly?: boolean;
  /** 数据范围：1=全部 2=自定义 3=本部门 4=本部门及以下 5=仅本人 6=部门及以下或本人 */
  dataScope?: string;
  /** 自定义数据权限关联的部门 ID 集合 */
  deptIds?: number[];
  deptCheckStrictly?: boolean;
}

/** 部门树节点（hutool Tree 序列化字段） */
interface DeptTreeNode {
  id: number;
  label: string;
  children?: DeptTreeNode[];
}

/** 数据范围下拉选项 */
const DATA_SCOPE_OPTIONS = [
  { label: '全部数据权限', value: '1' },
  { label: '自定数据权限', value: '2' },
  { label: '本部门数据权限', value: '3' },
  { label: '本部门及以下数据权限', value: '4' },
  { label: '仅本人数据权限', value: '5' },
  { label: '部门及以下或本人数据权限', value: '6' },
];

const SystemRole: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysRole | undefined>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const dict = useDict('sys_normal_disable');

  // 数据权限弹窗
  const [dsModalVisible, setDsModalVisible] = useState(false);
  const [dsRow, setDsRow] = useState<SysRole | undefined>();
  const [deptTree, setDeptTree] = useState<DeptTreeNode[]>([]);

  /**
   * 打开"数据权限"弹窗
   * 1) GET /system/role/{roleId}        拿到 dataScope、deptCheckStrictly
   * 2) GET /system/role/deptTree/{id}   拿到 { checkedKeys, depts }
   */
  const openDataScopeModal = async (record: SysRole) => {
    try {
      const [detail, tree] = await Promise.all([
        request<any>(`/system/role/${record.roleId}`, { method: 'GET' }),
        request<any>(`/system/role/deptTree/${record.roleId}`, { method: 'GET' }),
      ]);
      const role = detail.data || {};
      setDeptTree(tree.data?.depts || []);
      setDsRow({
        ...role,
        deptIds: tree.data?.checkedKeys || [],
        // 数据范围未配置时默认"全部"
        dataScope: role.dataScope || '1',
        deptCheckStrictly: role.deptCheckStrictly ?? true,
      });
      setDsModalVisible(true);
    } catch {
      // error handled by interceptor
    }
  };

  /** 提交数据权限 */
  const handleDataScopeSubmit = async (values: any) => {
    if (!dsRow) return false;
    try {
      await request('/system/role/dataScope', {
        method: 'PUT',
        data: {
          roleId: dsRow.roleId,
          dataScope: values.dataScope,
          // 仅"自定数据权限"时需要传部门列表
          deptIds: values.dataScope === '2' ? values.deptIds || [] : [],
          deptCheckStrictly: values.deptCheckStrictly ?? true,
        },
      });
      message.success('授权成功');
      setDsModalVisible(false);
      setDsRow(undefined);
      actionRef.current?.reload();
      return true;
    } catch {
      return false;
    }
  };

  /** 提交表单 */
  const handleSubmit = async (values: any) => {
    const isEdit = !!currentRow;
    try {
      if (isEdit) {
        await request('/system/role', {
          method: 'PUT',
          data: { ...values, roleId: currentRow!.roleId },
        });
      } else {
        await request('/system/role', {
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

  /** 删除角色 */
  const handleDelete = async (roleIds: string) => {
    try {
      await request(`/system/role/${roleIds}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {
      // error handled by interceptor
    }
  };

  const columns: ProColumns<SysRole>[] = [
    {
      title: '角色名称',
      dataIndex: 'roleName',
      width: 160,
      ellipsis: true,
    },
    {
      title: '权限字符',
      dataIndex: 'roleKey',
      width: 160,
      ellipsis: true,
    },
    {
      title: '显示顺序',
      dataIndex: 'roleSort',
      width: 100,
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      valueType: 'select',
      valueEnum: toValueEnum(dict.sys_normal_disable),
      render: (_, record) => <DictTag dictType="sys_normal_disable" value={record.status} />,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 170,
      search: false,
      valueType: 'dateTime',
    },
    {
      title: '操作',
      dataIndex: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      render: (_, record) => {
        const actions: TableActionItem[] = [
          {
            key: 'edit',
            label: '修改',
            icon: <EditOutlined />,
            onClick: async () => {
              const res = await request<any>(`/system/role/${record.roleId}`, { method: 'GET' });
              setCurrentRow(res.data);
              setModalVisible(true);
            },
          },
          {
            key: 'delete',
            label: '删除',
            icon: <DeleteOutlined />,
            danger: true,
            confirm: { title: '确认删除该角色吗？' },
            onClick: () => handleDelete(String(record.roleId)),
          },
          {
            key: 'dataScope',
            label: '数据权限',
            icon: <SafetyCertificateOutlined />,
            onClick: () => openDataScopeModal(record),
          },
          {
            key: 'authUser',
            label: '分配用户',
            icon: <TeamOutlined />,
            onClick: () => history.push(`/system/role-auth/user/${record.roleId}`),
          },
        ];
        return <TableActions actions={actions} max={2} />;
      },
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/role',
  });

  return (
    <PageContainer>
      <ProTable<SysRole>
        headerTitle="角色管理"
        actionRef={actionRef}
        rowKey="roleId"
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
              title={`确认删除选中的 ${selectedRowKeys.length} 个角色吗？`}
              onConfirm={() => handleDelete(selectedRowKeys.join(','))}
            >
              <Button danger icon={<DeleteOutlined />}>
                批量删除
              </Button>
            </Popconfirm>
          ) : null,
        ]}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/system/role/list', {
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
        title={currentRow ? '修改角色' : '新增角色'}
        open={modalVisible}
        onOpenChange={(open) => {
          if (!open) {
            setModalVisible(false);
            setCurrentRow(undefined);
          }
        }}
        initialValues={currentRow || { roleSort: 0, status: '0', menuCheckStrictly: true }}
        modalProps={{ destroyOnHidden: true, width: 720 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onFinish={handleSubmit}
      >
        <ProFormText
          name="roleName"
          label="角色名称"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入角色名称' }]}
          placeholder="请输入角色名称"
        />
        <ProFormText
          name="roleKey"
          label="权限字符"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入权限字符' }]}
          placeholder="请输入权限字符"
        />
        <ProFormDigit
          name="roleSort"
          label="显示顺序"
          colProps={{ xs: 24, sm: 12 }}
          min={0}
          rules={[{ required: true, message: '请输入显示顺序' }]}
        />
        <ProFormRadio.Group
          name="status"
          label="状态"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_normal_disable)}
        />
        <ProFormTreeSelect
          name="menuIds"
          label="菜单权限"
          colProps={{ span: 24 }}
          placeholder="请选择菜单权限"
          fieldProps={{
            allowClear: true,
            treeCheckable: true,
            treeCheckStrictly: true,
            showCheckedStrategy: TreeSelect.SHOW_ALL,
            fieldNames: { label: 'menuName', value: 'menuId', children: 'children' },
            treeDefaultExpandAll: false,
          }}
          request={async () => {
            const res = await request<any>('/system/menu/list', { method: 'GET' });
            const buildTree = (list: any[], parentId: number = 0): any[] => {
              return list
                .filter((item: any) => item.parentId === parentId)
                .map((item: any) => {
                  const children = buildTree(list, item.menuId);
                  return { ...item, children: children.length > 0 ? children : undefined };
                });
            };
            return buildTree(res.data || []);
          }}
        />
        <ProFormText name="remark" label="备注" colProps={{ span: 24 }} placeholder="请输入备注" />
      </ModalForm>

      {/* 数据权限弹窗：只编辑 dataScope + deptIds，提交独立接口 */}
      <ModalForm
        title={`分配数据权限${dsRow?.roleName ? ` - ${dsRow.roleName}` : ''}`}
        open={dsModalVisible}
        onOpenChange={(open) => {
          if (!open) {
            setDsModalVisible(false);
            setDsRow(undefined);
          }
        }}
        initialValues={dsRow}
        modalProps={{ destroyOnHidden: true, width: 600 }}
        layout="horizontal"
        labelCol={{ flex: '110px' }}
        wrapperCol={{ flex: 'auto' }}
        onFinish={handleDataScopeSubmit}
      >
        <ProFormText name="roleName" label="角色名称" disabled />
        <ProFormText name="roleKey" label="权限字符" disabled />
        <ProFormSelect
          name="dataScope"
          label="权限范围"
          options={DATA_SCOPE_OPTIONS}
          rules={[{ required: true, message: '请选择数据范围' }]}
          allowClear={false}
        />
        <ProFormDependency name={['dataScope']}>
          {({ dataScope }) =>
            dataScope === '2' ? (
              <ProFormTreeSelect
                name="deptIds"
                label="数据权限"
                rules={[{ required: true, message: '请选择部门' }]}
                fieldProps={{
                  treeData: deptTree,
                  treeCheckable: true,
                  // 父子关联（取消勾选父节点会取消所有子节点）
                  treeCheckStrictly: false,
                  showCheckedStrategy: TreeSelect.SHOW_ALL,
                  fieldNames: { label: 'label', value: 'id', children: 'children' },
                  treeDefaultExpandAll: true,
                  allowClear: true,
                  placeholder: '请选择部门',
                  style: { width: '100%' },
                }}
              />
            ) : null
          }
        </ProFormDependency>
      </ModalForm>
    </PageContainer>
  );
};

export default SystemRole;
