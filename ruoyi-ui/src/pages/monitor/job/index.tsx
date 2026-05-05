import { DeleteOutlined, EditOutlined, PlayCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { PageContainer, ProTable, type ActionType, type ProColumns } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Switch } from 'antd';
import React, { useRef, useState } from 'react';
import JobForm from './components/JobForm';
import DictTag from '@/components/DictTag';
import TableActions, { TableActionItem } from '@/components/TableActions';
import useResizableColumns from '@/hooks/useResizableColumns';
import { useDict } from '@/models/dict';
import { toValueEnum } from '@/utils/dict';

/** 定时任务数据项 */
interface JobItem {
  jobId: number;
  jobName: string;
  jobGroup: string;
  invokeTarget: string;
  cronExpression: string;
  status: string;
  createTime: string;
  concurrent: string;
  misfirePolicy: string;
  jobParams: string;
}

const JobPage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState<JobItem | undefined>();

  const dict = useDict('sys_job_group', 'sys_job_status');

  /** 切换任务状态 */
  const handleStatusChange = async (record: JobItem, checked: boolean) => {
    const newStatus = checked ? '0' : '1';
    try {
      await request('/monitor/job/changeStatus', {
        method: 'PUT',
        data: { jobId: record.jobId, status: newStatus },
      });
      message.success('状态修改成功');
      actionRef.current?.reload();
    } catch {
      // 错误由拦截器处理
    }
  };

  /** 执行一次 */
  const handleRun = async (record: JobItem) => {
    try {
      await request('/monitor/job/run', {
        method: 'PUT',
        data: { jobId: record.jobId, jobGroup: record.jobGroup },
      });
      message.success('执行成功');
    } catch {
      // 错误由拦截器处理
    }
  };

  const columns: ProColumns<JobItem>[] = [
    {
      title: '任务编号',
      dataIndex: 'jobId',
      search: false,
      width: 90,
    },
    {
      title: '任务名称',
      dataIndex: 'jobName',
      valueType: 'text',
      width: 160,
      ellipsis: true,
      fieldProps: { placeholder: '请输入任务名称' },
    },
    {
      title: '任务组名',
      dataIndex: 'jobGroup',
      valueType: 'select',
      width: 110,
      valueEnum: toValueEnum(dict.sys_job_group),
      render: (_, record) => <DictTag dictType="sys_job_group" value={record.jobGroup} />,
    },
    {
      title: '调用目标字符串',
      dataIndex: 'invokeTarget',
      search: false,
      width: 240,
      ellipsis: true,
    },
    {
      title: 'cron表达式',
      dataIndex: 'cronExpression',
      search: false,
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      width: 100,
      valueEnum: toValueEnum(dict.sys_job_status),
      render: (_, record) => (
        <Switch
          checked={record.status === '0'}
          checkedChildren="运行"
          unCheckedChildren="暂停"
          onChange={(checked) => handleStatusChange(record, checked)}
        />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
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
            key: 'edit',
            label: '修改',
            icon: <EditOutlined />,
            onClick: () => {
              setCurrentRow(record);
              setFormOpen(true);
            },
          },
          {
            key: 'run',
            label: '执行一次',
            icon: <PlayCircleOutlined />,
            confirm: { title: '确认立即执行一次?' },
            onClick: () => handleRun(record),
          },
          {
            key: 'delete',
            label: '删除',
            icon: <DeleteOutlined />,
            danger: true,
            confirm: { title: '确认删除此定时任务?' },
            onClick: async () => {
              try {
                await request(`/monitor/job/${record.jobId}`, { method: 'DELETE' });
                message.success('删除成功');
                actionRef.current?.reload();
              } catch {
                // 错误由拦截器处理
              }
            },
          },
        ];
        return <TableActions actions={actions} max={3} />;
      },
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'monitor/job',
  });

  return (
    <PageContainer>
      <ProTable<JobItem>
        headerTitle="定时任务"
        actionRef={actionRef}
        rowKey="jobId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          return request('/monitor/job/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
        }}
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              setFormOpen(true);
            }}
          >
            新增
          </Button>,
        ]}
        pagination={{ defaultPageSize: 10 }}
        search={{ labelWidth: 'auto' }}
      />

      <JobForm
        open={formOpen}
        values={currentRow}
        onCancel={() => {
          setFormOpen(false);
          setCurrentRow(undefined);
        }}
        onSuccess={() => {
          setFormOpen(false);
          setCurrentRow(undefined);
          actionRef.current?.reload();
        }}
      />
    </PageContainer>
  );
};

export default JobPage;
