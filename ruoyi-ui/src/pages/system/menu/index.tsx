import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ActionType, ModalForm, PageContainer, ProColumns, ProFormDigit, ProFormRadio, ProFormSelect, ProFormText, ProFormTreeSelect, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import DictTag from '@/components/DictTag';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toOptions, toValueEnum } from '@/utils/dict';

/** 菜单数据类型 */
interface SysMenu {
  menuId: number;
  menuName: string;
  parentId: number;
  orderNum: number;
  path: string;
  component: string;
  query?: string;
  isFrame: string;
  isCache: string;
  menuType: string;
  visible: string;
  status: string;
  perms?: string;
  icon?: string;
  createTime?: string;
  children?: SysMenu[];
}

/** 菜单类型映射 */
const menuTypeMap: Record<string, { text: string; color: string }> = {
  M: { text: '目录', color: 'blue' },
  C: { text: '菜单', color: 'green' },
  F: { text: '按钮', color: 'orange' },
};

const SystemMenu: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysMenu | undefined>();
  const [menuType, setMenuType] = useState<string>('M');

  const dict = useDict('sys_normal_disable', 'sys_show_hide');

  /** 构建树形结构 */
  const buildTree = (list: any[], parentId: number = 0): any[] => {
    return list
      .filter((item: any) => item.parentId === parentId)
      .sort((a: any, b: any) => a.orderNum - b.orderNum)
      .map((item: any) => {
        const children = buildTree(list, item.menuId);
        // 显式覆盖 children — 后端可能返回 children: []，会让叶子节点出现假展开按钮
        return { ...item, children: children.length > 0 ? children : undefined };
      });
  };

  /** 提交表单 */
  const handleSubmit = async (values: any) => {
    const isEdit = !!currentRow;
    try {
      if (isEdit) {
        await request('/system/menu', {
          method: 'PUT',
          data: { ...values, menuId: currentRow!.menuId },
        });
      } else {
        await request('/system/menu', {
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

  /** 删除菜单 */
  const handleDelete = async (menuId: number) => {
    try {
      await request(`/system/menu/${menuId}`, { method: 'DELETE' });
      message.success('删除成功');
      actionRef.current?.reload();
    } catch {
      // error handled by interceptor
    }
  };

  const columns: ProColumns<SysMenu>[] = [
    {
      title: '菜单名称',
      dataIndex: 'menuName',
      width: 200,
    },
    {
      title: '图标',
      dataIndex: 'icon',
      width: 80,
      search: false,
    },
    {
      title: '排序',
      dataIndex: 'orderNum',
      width: 80,
      search: false,
    },
    {
      title: '类型',
      dataIndex: 'menuType',
      width: 80,
      search: false,
      render: (_, record) => {
        const type = menuTypeMap[record.menuType];
        return type ? <Tag color={type.color}>{type.text}</Tag> : record.menuType;
      },
    },
    {
      title: '权限标识',
      dataIndex: 'perms',
      width: 180,
      search: false,
    },
    {
      title: '组件路径',
      dataIndex: 'component',
      width: 180,
      search: false,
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
      width: 200,
      valueType: 'option',
      fixed: 'right',
      render: (_, record) => [
        <Button
          key="add"
          type="link"
          size="small"
          icon={<PlusOutlined />}
          onClick={() => {
            setCurrentRow(undefined);
            setMenuType('M');
            setModalVisible(true);
          }}
        >
          新增
        </Button>,
        <Button
          key="edit"
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => {
            setCurrentRow(record);
            setMenuType(record.menuType);
            setModalVisible(true);
          }}
        >
          修改
        </Button>,
        <Popconfirm
          key="delete"
          title="确认删除该菜单吗？"
          onConfirm={() => handleDelete(record.menuId)}
        >
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>,
      ],
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/menu',
  });

  return (
    <PageContainer>
      <ProTable<SysMenu>
        headerTitle="菜单管理"
        actionRef={actionRef}
        rowKey="menuId"
        search={false}
        pagination={false}
        expandable={{
          rowExpandable: (record) => !!record.children?.length,
        }}
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              setMenuType('M');
              setModalVisible(true);
            }}
          >
            新增
          </Button>,
          <Button
            key="refresh"
            onClick={() => actionRef.current?.reload()}
          >
            刷新
          </Button>,
        ]}
        request={async () => {
          const res = await request<any>('/system/menu/list', { method: 'GET' });
          const tree = buildTree(res.data || []);
          return { data: tree, total: tree.length, success: true };
        }}
        columns={resizableColumns}
        components={components}
        scroll={scroll}
      />

      <ModalForm
        title={currentRow ? '修改菜单' : '新增菜单'}
        open={modalVisible}
        onOpenChange={(open) => {
          if (!open) {
            setModalVisible(false);
            setCurrentRow(undefined);
          }
        }}
        initialValues={currentRow || {
          menuType: 'M',
          orderNum: 0,
          isFrame: '1',
          isCache: '0',
          visible: '0',
          status: '0',
        }}
        modalProps={{ destroyOnHidden: true, width: 720 }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        onValuesChange={(changedValues) => {
          if (changedValues.menuType !== undefined) {
            setMenuType(changedValues.menuType);
          }
        }}
        onFinish={handleSubmit}
      >
        <ProFormRadio.Group
          name="menuType"
          label="菜单类型"
          colProps={{ span: 24 }}
          options={[
            { label: '目录', value: 'M' },
            { label: '菜单', value: 'C' },
            { label: '按钮', value: 'F' },
          ]}
          rules={[{ required: true, message: '请选择菜单类型' }]}
          fieldProps={{ onChange: (e) => setMenuType(e.target.value) }}
        />
        <ProFormTreeSelect
          name="parentId"
          label="上级菜单"
          colProps={{ span: 24 }}
          placeholder="请选择上级菜单"
          request={async () => {
            const res = await request<any>('/system/menu/list', { method: 'GET' });
            return buildTree(res.data || []);
          }}
          fieldProps={{
            fieldNames: { label: 'menuName', value: 'menuId', children: 'children' },
            treeDefaultExpandAll: true,
          }}
        />
        <ProFormText
          name="menuName"
          label="菜单名称"
          colProps={{ xs: 24, sm: 12 }}
          rules={[{ required: true, message: '请输入菜单名称' }]}
          placeholder="请输入菜单名称"
        />
        <ProFormDigit
          name="orderNum"
          label="显示排序"
          colProps={{ xs: 24, sm: 12 }}
          min={0}
          rules={[{ required: true, message: '请输入显示排序' }]}
        />

        {menuType === 'M' && (
          <ProFormSelect
            name="isFrame"
            label="是否外链"
            colProps={{ xs: 24, sm: 12 }}
            options={[
              { label: '是', value: '0' },
              { label: '否', value: '1' },
            ]}
          />
        )}
        {(menuType === 'M' || menuType === 'C') && (
          <ProFormText
            name="path"
            label="路由地址"
            colProps={{ xs: 24, sm: 12 }}
            rules={[{ required: true, message: '请输入路由地址' }]}
            placeholder="请输入路由地址"
          />
        )}

        {menuType === 'C' && (
          <>
            <ProFormText
              name="component"
              label="组件路径"
              colProps={{ xs: 24, sm: 12 }}
              placeholder="请输入组件路径"
            />
            <ProFormText
              name="query"
              label="路由参数"
              colProps={{ xs: 24, sm: 12 }}
              placeholder="请输入路由参数"
            />
          </>
        )}

        {(menuType === 'C' || menuType === 'F') && (
          <ProFormText
            name="perms"
            label="权限字符"
            colProps={{ xs: 24, sm: 12 }}
            placeholder="如: system:user:list"
          />
        )}

        {(menuType === 'M' || menuType === 'C') && (
          <>
            <ProFormText
              name="icon"
              label="菜单图标"
              colProps={{ xs: 24, sm: 12 }}
              placeholder="请输入图标名称"
            />
            <ProFormSelect
              name="isCache"
              label="是否缓存"
              colProps={{ xs: 24, sm: 12 }}
              options={[
                { label: '缓存', value: '0' },
                { label: '不缓存', value: '1' },
              ]}
            />
            <ProFormSelect
              name="visible"
              label="是否显示"
              colProps={{ xs: 24, sm: 12 }}
              options={toOptions(dict.sys_show_hide)}
            />
          </>
        )}

        <ProFormSelect
          name="status"
          label="菜单状态"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_normal_disable)}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default SystemMenu;
