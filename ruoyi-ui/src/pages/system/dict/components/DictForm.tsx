import { request } from '@umijs/max';
import { App, Modal } from 'antd';
import React, { useEffect } from 'react';
import {
  ProForm,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-components';

interface DictFormProps {
  open: boolean;
  values?: {
    dictId?: number;
    dictName?: string;
    dictType?: string;
    status?: string;
    remark?: string;
  };
  onCancel: () => void;
  onSuccess: () => void;
}

const DictForm: React.FC<DictFormProps> = ({ open, values, onCancel, onSuccess }) => {
  const { message } = App.useApp();
  const isEdit = !!values?.dictId;
  const [form] = ProForm.useForm();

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
        await request('/system/dict/type', {
          method: 'PUT',
          data: { ...formData, dictId: values!.dictId },
        });
        message.success('修改成功');
      } else {
        await request('/system/dict/type', {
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
      title={isEdit ? '修改字典类型' : '新增字典类型'}
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      width={520}
    >
      <ProForm
        form={form}
        onFinish={handleFinish}
        initialValues={{ status: '0' }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        style={{ marginTop: 24 }}
      >
        <ProFormText
          name="dictName"
          label="字典名称"
          placeholder="请输入字典名称"
          rules={[{ required: true, message: '请输入字典名称' }]}
        />
        <ProFormText
          name="dictType"
          label="字典类型"
          placeholder="请输入字典类型"
          rules={[{ required: true, message: '请输入字典类型' }]}
          disabled={isEdit}
        />
        <ProFormTextArea name="remark" label="备注" placeholder="请输入备注" />
      </ProForm>
    </Modal>
  );
};

export default DictForm;
