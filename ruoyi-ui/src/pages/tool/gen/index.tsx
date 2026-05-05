import { CodeOutlined, DeleteOutlined, DownloadOutlined, EditOutlined, EyeOutlined, ImportOutlined } from '@ant-design/icons';
import { PageContainer, ProTable, type ActionType, type ProColumns } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Checkbox, Modal, Space, Spin } from 'antd';
import React, { useCallback, useRef, useState } from 'react';
import TableActions, { TableActionItem } from '@/components/TableActions';
import useResizableColumns from '@/hooks/useResizableColumns';

/** 代码生成表数据项 */
interface GenTableItem {
  tableId: number;
  tableName: string;
  tableComment: string;
  engine: string;
  createTime: string;
  updateTime: string;
}

/** 数据库表数据项 */
interface DbTableItem {
  tableName: string;
  tableComment: string;
}

const GenPage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();

  /** 导入弹窗状态 */
  const [importOpen, setImportOpen] = useState(false);
  const [dbTables, setDbTables] = useState<DbTableItem[]>([]);
  const [dbLoading, setDbLoading] = useState(false);
  const [selectedTables, setSelectedTables] = useState<string[]>([]);

  /** 获取可导入的数据库表列表 */
  const fetchDbTables = useCallback(async () => {
    setDbLoading(true);
    try {
      const res = await request<DbTableItem[]>('/tool/gen/db/list', { method: 'GET' });
      setDbTables((res.data as unknown as DbTableItem[]) || []);
    } catch {
      // 错误由拦截器处理
    } finally {
      setDbLoading(false);
    }
  }, []);

  /** 打开导入弹窗 */
  const handleOpenImport = async () => {
    setSelectedTables([]);
    setImportOpen(true);
    await fetchDbTables();
  };

  /** 确认导入 */
  const handleImport = async () => {
    if (selectedTables.length === 0) {
      message.warning('请选择要导入的表');
      return;
    }
    try {
      await request('/tool/gen/importTables', {
        method: 'POST',
        data: { tables: selectedTables.join(',') },
      });
      message.success('导入成功');
      setImportOpen(false);
      actionRef.current?.reload();
    } catch {
      // 错误由拦截器处理
    }
  };

  /** 预览代码 */
  const handlePreview = async (record: GenTableItem) => {
    try {
      const res = await request(`/tool/gen/preview/${record.tableId}`, { method: 'GET' });
      const previewData = res.data as unknown as Record<string, string>;
      const content = Object.entries(previewData || {})
        .map(([key, val]) => `// ========== ${key} ==========\n${val}`)
        .join('\n\n');
      Modal.info({
        title: `代码预览 - ${record.tableName}`,
        width: 800,
        content: (
          <pre
            style={{
              maxHeight: 500,
              overflow: 'auto',
              background: '#f5f5f5',
              padding: 16,
              borderRadius: 4,
              fontSize: 12,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
            }}
          >
            {content}
          </pre>
        ),
      });
    } catch {
      // 错误由拦截器处理
    }
  };

  /** 生成代码(下载) */
  const handleGenerate = async (record: GenTableItem) => {
    try {
      const response = await fetch(`/tool/gen/batchGenCode?tables=${record.tableName}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('Access-Token')}`,
        },
      });
      if (!response.ok) {
        throw new Error('下载失败');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${record.tableName}.zip`;
      link.click();
      window.URL.revokeObjectURL(url);
      message.success('生成成功');
    } catch {
      message.error('生成代码失败');
    }
  };

  const columns: ProColumns<GenTableItem>[] = [
    {
      title: '表名称',
      dataIndex: 'tableName',
      valueType: 'text',
      width: 200,
      ellipsis: true,
      fieldProps: { placeholder: '请输入表名称' },
    },
    {
      title: '表描述',
      dataIndex: 'tableComment',
      valueType: 'text',
      width: 220,
      ellipsis: true,
      fieldProps: { placeholder: '请输入表描述' },
    },
    {
      title: '存储引擎',
      dataIndex: 'engine',
      search: false,
      width: 120,
      render: (_, record) => record.engine || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      search: false,
      width: 170,
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      valueType: 'dateTime',
      search: false,
      width: 170,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      fixed: 'right',
      render: (_, record) => {
        const actions: TableActionItem[] = [
          {
            key: 'generate',
            label: '生成代码',
            icon: <DownloadOutlined />,
            onClick: () => handleGenerate(record),
          },
          {
            key: 'preview',
            label: '预览代码',
            icon: <EyeOutlined />,
            onClick: () => handlePreview(record),
          },
          {
            key: 'edit',
            label: '编辑',
            icon: <EditOutlined />,
            onClick: () => {
              Modal.info({
                title: `编辑 - ${record.tableName}`,
                width: 900,
                content: (
                  <div>
                    <p>表名称: {record.tableName}</p>
                    <p>表描述: {record.tableComment}</p>
                    <p>存储引擎: {record.engine}</p>
                    <p style={{ color: '#999', marginTop: 16 }}>
                      完整的列编辑功能请访问独立编辑页面 /tool/gen/edit/index?tableId={record.tableId}
                    </p>
                  </div>
                ),
              });
            },
          },
          {
            key: 'delete',
            label: '删除',
            icon: <DeleteOutlined />,
            danger: true,
            confirm: { title: '确认删除此代码生成配置?' },
            onClick: async () => {
              try {
                await request(`/tool/gen/${record.tableId}`, { method: 'DELETE' });
                message.success('删除成功');
                actionRef.current?.reload();
              } catch {
                // 错误由拦截器处理
              }
            },
          },
        ];
        return <TableActions actions={actions} max={2} />;
      },
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'tool/gen',
  });

  return (
    <PageContainer>
      <ProTable<GenTableItem>
        headerTitle="代码生成"
        actionRef={actionRef}
        rowKey="tableId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/tool/gen/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
        }}
        toolBarRender={() => [
          <Button
            key="import"
            type="primary"
            icon={<ImportOutlined />}
            onClick={handleOpenImport}
          >
            导入
          </Button>,
        ]}
        pagination={{ defaultPageSize: 10 }}
        search={{ labelWidth: 'auto' }}
      />

      {/* 导入表弹窗 */}
      <Modal
        title="导入表"
        open={importOpen}
        onCancel={() => setImportOpen(false)}
        onOk={handleImport}
        okText="确认导入"
        cancelText="取消"
        width={600}
      >
        <Spin spinning={dbLoading}>
          {dbTables.length === 0 && !dbLoading ? (
            <div style={{ textAlign: 'center', padding: 24, color: '#999' }}>
              暂无可导入的表
            </div>
          ) : (
            <div style={{ maxHeight: 400, overflow: 'auto', padding: '8px 0' }}>
              <Checkbox.Group
                value={selectedTables}
                onChange={(values) => setSelectedTables(values as string[])}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                {dbTables.map((table) => (
                  <Checkbox key={table.tableName} value={table.tableName}>
                    {table.tableName}
                    <span style={{ color: '#999', marginLeft: 8 }}>
                      ({table.tableComment || '无描述'})
                    </span>
                  </Checkbox>
                ))}
              </Checkbox.Group>
            </div>
          )}
        </Spin>
      </Modal>
    </PageContainer>
  );
};

export default GenPage;
