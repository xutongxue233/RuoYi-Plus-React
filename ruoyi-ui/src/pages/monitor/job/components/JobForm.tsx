import { request } from '@umijs/max';
import { App, Modal } from 'antd';
import React, { useEffect } from 'react';
import {
  ProForm,
  ProFormDigit,
  ProFormRadio,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-components';
import { useDict } from '@/models/dict';
import { toOptions } from '@/utils/dict';

interface JobFormProps {
  open: boolean;
  values?: {
    jobId?: number;
    jobName?: string;
    jobGroup?: string;
    invokeTarget?: string;
    cronExpression?: string;
    concurrent?: string;
    misfirePolicy?: string;
    jobParams?: string;
    status?: string;
  };
  onCancel: () => void;
  onSuccess: () => void;
}

const JobForm: React.FC<JobFormProps> = ({ open, values, onCancel, onSuccess }) => {
  const { message } = App.useApp();
  const isEdit = !!values?.jobId;
  const [form] = ProForm.useForm();
  const dict = useDict('sys_job_group', 'sys_job_status');

  useEffect(() => {
    if (open) {
      if (values) {
        form.setFieldsValue(values);
      } else {
        form.resetFields();
      }
    }
  }, [open, values, form]);

  const handleFinish = async (formData: any) => {
    try {
      if (isEdit) {
        await request('/monitor/job', {
          method: 'PUT',
          data: { ...formData, jobId: values!.jobId },
        });
        message.success('修改成功');
      } else {
        await request('/monitor/job', {
          method: 'POST',
          data: formData,
        });
        message.success('新增成功');
      }
      onSuccess();
    } catch {
      // 错误由拦截器处理
    }
  };

  return (
    <Modal
      title={isEdit ? '修改定时任务' : '新增定时任务'}
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      width={600}
    >
      <ProForm
        form={form}
        onFinish={handleFinish}
        initialValues={{
          jobGroup: 'DEFAULT',
          concurrent: '1',
          misfirePolicy: '3',
          status: '0',
        }}
        style={{ marginTop: 24 }}
      >
        <ProFormText
          name="jobName"
          label="任务名称"
          placeholder="请输入任务名称"
          rules={[{ required: true, message: '请输入任务名称' }]}
        />
        <ProFormText
          name="invokeTarget"
          label="调用目标字符串"
          placeholder="请输入调用目标字符串"
          rules={[{ required: true, message: '请输入调用目标字符串' }]}
        />
        <ProFormText
          name="cronExpression"
          label="cron表达式"
          placeholder="请输入cron表达式"
          rules={[{ required: true, message: '请输入cron表达式' }]}
        />
        <ProFormRadio.Group
          name="concurrent"
          label="是否并发"
          options={[
            { label: '允许', value: '0' },
            { label: '禁止', value: '1' },
          ]}
        />
        <ProFormSelect
          name="misfirePolicy"
          label="执行策略"
          options={[
            { label: '立即执行', value: '1' },
            { label: '执行一次', value: '2' },
            { label: '放弃执行', value: '3' },
          ]}
          rules={[{ required: true, message: '请选择执行策略' }]}
        />
        <ProFormSelect
          name="jobGroup"
          label="任务组名"
          options={toOptions(dict.sys_job_group)}
        />
        <ProFormText
          name="jobParams"
          label="执行参数"
          placeholder="请输入执行参数"
        />
        <ProFormRadio.Group
          name="status"
          label="状态"
          options={toOptions(dict.sys_job_status)}
        />
      </ProForm>
    </Modal>
  );
};

export default JobForm;
