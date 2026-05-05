import { ArrowLeftOutlined } from '@ant-design/icons';
import { PageContainer, ProForm, ProFormDigit, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { history, request, useParams } from '@umijs/max';
import { App, Button, Card, Space, Spin, Table, Tabs } from 'antd';
import React, { useEffect, useState } from 'react';
import useResizableColumns from '@/hooks/useResizableColumns';

interface GenTableColumn {
  columnId: number;
  columnName: string;
  columnComment: string;
  columnType: string;
  javaType: string;
  javaField: string;
  isPk: string;
  isIncrement: string;
  isRequired: string;
  isInsert: string;
  isEdit: string;
  isList: string;
  isQuery: string;
  queryType: string;
  htmlType: string;
  dictType: string;
}

const javaTypes = ['Long', 'String', 'Integer', 'Double', 'BigDecimal', 'Date', 'Boolean'];
const queryTypes = ['EQ', 'NE', 'GT', 'GTE', 'LT', 'LTE', 'LIKE', 'BETWEEN'];
const htmlTypes = ['input', 'textarea', 'select', 'radio', 'checkbox', 'datetime', 'imageUpload', 'fileUpload', 'editor'];

const GenEditTable: React.FC = () => {
  const params = useParams();
  const tableId = Number(params.tableId);
  const { message } = App.useApp();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [info, setInfo] = useState<any>(null);
  const [columns, setColumns] = useState<GenTableColumn[]>([]);
  const [form] = ProForm.useForm();

  useEffect(() => {
    if (!Number.isFinite(tableId)) return;
    setLoading(true);
    Promise.all([
      request<any>(`/tool/gen/${tableId}`, { method: 'GET' }),
      request<any>(`/tool/gen/column/${tableId}`, { method: 'GET' }),
    ])
      .then(([tableRes, colRes]) => {
        const data = tableRes.data || {};
        setInfo(data);
        form.setFieldsValue(data.info || data);
        setColumns(colRes.data || colRes.rows || []);
      })
      .finally(() => setLoading(false));
  }, [tableId, form]);

  const handleSave = async () => {
    setSubmitting(true);
    try {
      const values = await form.validateFields();
      const payload = {
        ...info?.info,
        ...values,
        tableId,
        columns: columns,
      };
      await request('/tool/gen', { method: 'PUT', data: payload });
      message.success('保存成功');
      history.back();
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  const updateColumn = (rowIndex: number, key: keyof GenTableColumn, value: any) => {
    setColumns((prev) => prev.map((c, i) => (i === rowIndex ? { ...c, [key]: value } : c)));
  };

  const columnTableColumns = [
    { title: '序号', dataIndex: 'columnId', width: 60, render: (_: any, _r: any, i: number) => i + 1 },
    { title: '字段名', dataIndex: 'columnName', width: 130 },
    {
      title: '字段描述',
      dataIndex: 'columnComment',
      width: 150,
      render: (_: any, r: GenTableColumn, i: number) => (
        <input
          className="ant-input"
          defaultValue={r.columnComment}
          onBlur={(e) => updateColumn(i, 'columnComment', e.target.value)}
        />
      ),
    },
    { title: '物理类型', dataIndex: 'columnType', width: 110 },
    {
      title: 'Java 类型',
      dataIndex: 'javaType',
      width: 130,
      render: (_: any, r: GenTableColumn, i: number) => (
        <select
          className="ant-input"
          value={r.javaType || 'String'}
          onChange={(e) => updateColumn(i, 'javaType', e.target.value)}
        >
          {javaTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      ),
    },
    {
      title: 'Java 字段',
      dataIndex: 'javaField',
      width: 140,
      render: (_: any, r: GenTableColumn, i: number) => (
        <input
          className="ant-input"
          defaultValue={r.javaField}
          onBlur={(e) => updateColumn(i, 'javaField', e.target.value)}
        />
      ),
    },
    {
      title: '插入',
      dataIndex: 'isInsert',
      width: 60,
      render: (_: any, r: GenTableColumn, i: number) => (
        <input type="checkbox" checked={r.isInsert === '1'} onChange={(e) => updateColumn(i, 'isInsert', e.target.checked ? '1' : '0')} />
      ),
    },
    {
      title: '编辑',
      dataIndex: 'isEdit',
      width: 60,
      render: (_: any, r: GenTableColumn, i: number) => (
        <input type="checkbox" checked={r.isEdit === '1'} onChange={(e) => updateColumn(i, 'isEdit', e.target.checked ? '1' : '0')} />
      ),
    },
    {
      title: '列表',
      dataIndex: 'isList',
      width: 60,
      render: (_: any, r: GenTableColumn, i: number) => (
        <input type="checkbox" checked={r.isList === '1'} onChange={(e) => updateColumn(i, 'isList', e.target.checked ? '1' : '0')} />
      ),
    },
    {
      title: '查询',
      dataIndex: 'isQuery',
      width: 60,
      render: (_: any, r: GenTableColumn, i: number) => (
        <input type="checkbox" checked={r.isQuery === '1'} onChange={(e) => updateColumn(i, 'isQuery', e.target.checked ? '1' : '0')} />
      ),
    },
    {
      title: '查询方式',
      dataIndex: 'queryType',
      width: 110,
      render: (_: any, r: GenTableColumn, i: number) => (
        <select
          className="ant-input"
          value={r.queryType || 'EQ'}
          onChange={(e) => updateColumn(i, 'queryType', e.target.value)}
        >
          {queryTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      ),
    },
    {
      title: '显示类型',
      dataIndex: 'htmlType',
      width: 130,
      render: (_: any, r: GenTableColumn, i: number) => (
        <select
          className="ant-input"
          value={r.htmlType || 'input'}
          onChange={(e) => updateColumn(i, 'htmlType', e.target.value)}
        >
          {htmlTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      ),
    },
    {
      title: '字典类型',
      dataIndex: 'dictType',
      width: 130,
      render: (_: any, r: GenTableColumn, i: number) => (
        <input
          className="ant-input"
          defaultValue={r.dictType}
          onBlur={(e) => updateColumn(i, 'dictType', e.target.value)}
        />
      ),
    },
  ];

  const fieldsResizable = useResizableColumns(columnTableColumns as any, {
    storageKey: 'tool/gen/editTable',
  });

  return (
    <PageContainer
      header={{
        title: '修改生成配置',
        extra: [
          <Button key="back" icon={<ArrowLeftOutlined />} onClick={() => history.back()}>
            返回
          </Button>,
        ],
      }}
    >
      <Spin spinning={loading}>
        <Tabs
          defaultActiveKey="basic"
          items={[
            {
              key: 'basic',
              label: '基本信息',
              children: (
                <Card>
                  <ProForm form={form} submitter={false} layout="horizontal" labelCol={{ flex: '160px' }}>
                    <ProFormText name="tableName" label="表名称" disabled />
                    <ProFormText name="tableComment" label="表描述" rules={[{ required: true }]} />
                    <ProFormText name="className" label="实体类名称" rules={[{ required: true }]} />
                    <ProFormTextArea name="remark" label="备注" />
                  </ProForm>
                </Card>
              ),
            },
            {
              key: 'fields',
              label: '字段信息',
              children: (
                <Card>
                  <Table<GenTableColumn>
                    rowKey="columnId"
                    columns={fieldsResizable.columns as any}
                    components={fieldsResizable.components}
                    dataSource={columns}
                    pagination={false}
                    scroll={fieldsResizable.scroll}
                  />
                </Card>
              ),
            },
            {
              key: 'gen',
              label: '生成信息',
              children: (
                <Card>
                  <ProForm form={form} submitter={false} layout="horizontal" labelCol={{ flex: '160px' }}>
                    <ProFormSelect
                      name="tplCategory"
                      label="生成模板"
                      options={[
                        { label: '单表（增删改查）', value: 'crud' },
                        { label: '树表（增删改查）', value: 'tree' },
                        { label: '主子表（增删改查）', value: 'sub' },
                      ]}
                    />
                    <ProFormText name="packageName" label="生成包路径" rules={[{ required: true }]} />
                    <ProFormText name="moduleName" label="生成模块名" rules={[{ required: true }]} />
                    <ProFormText name="businessName" label="生成业务名" rules={[{ required: true }]} />
                    <ProFormText name="functionName" label="生成功能名" rules={[{ required: true }]} />
                    <ProFormText name="functionAuthor" label="作者" rules={[{ required: true }]} />
                    <ProFormSelect
                      name="genType"
                      label="生成代码方式"
                      options={[
                        { label: 'zip 压缩包', value: '0' },
                        { label: '自定义路径', value: '1' },
                      ]}
                    />
                    <ProFormText name="genPath" label="生成路径（自定义）" />
                    <ProFormDigit name="parentMenuId" label="上级菜单 ID" />
                  </ProForm>
                </Card>
              ),
            },
          ]}
        />
        <Space style={{ marginTop: 16 }}>
          <Button type="primary" onClick={handleSave} loading={submitting}>
            保存
          </Button>
          <Button onClick={() => history.back()}>取消</Button>
        </Space>
      </Spin>
    </PageContainer>
  );
};

export default GenEditTable;
