import { request } from '@umijs/max';
import { App, Modal } from 'antd';
import React, { useEffect } from 'react';
import {
  ProForm,
  ProFormRadio,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-components';
import { useDict } from '@/models/dict';
import { toOptions } from '@/utils/dict';

interface NoticeFormProps {
  open: boolean;
  values?: {
    noticeId?: number;
    noticeTitle?: string;
    noticeType?: string;
    status?: string;
    noticeContent?: string;
  };
  onCancel: () => void;
  onSuccess: () => void;
}

const NoticeForm: React.FC<NoticeFormProps> = ({ open, values, onCancel, onSuccess }) => {
  const { message } = App.useApp();
  const isEdit = !!values?.noticeId;
  const [form] = ProForm.useForm();
  const dict = useDict('sys_notice_type', 'sys_notice_status');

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
        await request('/system/notice', {
          method: 'PUT',
          data: { ...formData, noticeId: values!.noticeId },
        });
        message.success('修改成功');
      } else {
        await request('/system/notice', {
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
      title={isEdit ? '修改公告' : '新增公告'}
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      width={720}
    >
      <ProForm
        form={form}
        onFinish={handleFinish}
        initialValues={{ noticeType: '1', status: '0' }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        style={{ marginTop: 24 }}
      >
        <ProFormText
          name="noticeTitle"
          label="公告标题"
          colProps={{ span: 24 }}
          placeholder="请输入公告标题"
          rules={[{ required: true, message: '请输入公告标题' }]}
        />
        <ProFormSelect
          name="noticeType"
          label="公告类型"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_notice_type)}
          rules={[{ required: true, message: '请选择公告类型' }]}
        />
        <ProFormRadio.Group
          name="status"
          label="状态"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_notice_status)}
        />
        <ProFormTextArea
          name="noticeContent"
          label="内容"
          colProps={{ span: 24 }}
          placeholder="请输入公告内容"
          fieldProps={{ rows: 6 }}
          rules={[{ required: true, message: '请输入公告内容' }]}
        />
      </ProForm>
    </Modal>
  );
};

export default NoticeForm;
