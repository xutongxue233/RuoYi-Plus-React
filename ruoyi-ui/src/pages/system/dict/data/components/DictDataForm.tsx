import { request } from '@umijs/max';
import { App, Modal } from 'antd';
import React, { useEffect } from 'react';
import {
  ProForm,
  ProFormDigit,
  ProFormRadio,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-components';
import { useDict } from '@/models/dict';
import { toOptions } from '@/utils/dict';

interface DictDataFormProps {
  open: boolean;
  dictType: string;
  values?: {
    dictCode?: number;
    dictLabel?: string;
    dictValue?: string;
    dictSort?: number;
    dictType?: string;
    isDefault?: string;
    remark?: string;
  };
  onCancel: () => void;
  onSuccess: () => void;
}

const DictDataForm: React.FC<DictDataFormProps> = ({
  open,
  dictType,
  values,
  onCancel,
  onSuccess,
}) => {
  const { message } = App.useApp();
  const isEdit = !!values?.dictCode;
  const [form] = ProForm.useForm();
  const dict = useDict('sys_yes_no');

  useEffect(() => {
    if (open) {
      if (values) {
        form.setFieldsValue(values);
      } else {
        form.resetFields();
        form.setFieldsValue({ dictType, dictSort: 0, isDefault: 'N' });
      }
    }
  }, [open, values, dictType, form]);

  const handleFinish = async (formData: any) => {
    try {
      if (isEdit) {
        await request('/system/dict/data', {
          method: 'PUT',
          data: { ...formData, dictCode: values!.dictCode, dictType },
        });
        message.success('修改成功');
      } else {
        await request('/system/dict/data', {
          method: 'POST',
          data: { ...formData, dictType },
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
      title={isEdit ? '修改字典数据' : '新增字典数据'}
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      width={720}
    >
      <ProForm
        form={form}
        onFinish={handleFinish}
        initialValues={{ dictSort: 0, isDefault: 'N' }}
        layout="horizontal"
        labelCol={{ flex: '100px' }}
        wrapperCol={{ flex: 'auto' }}
        grid
        rowProps={{ gutter: [16, 0] }}
        style={{ marginTop: 24 }}
      >
        <ProFormText
          name="dictType"
          label="字典类型"
          colProps={{ span: 24 }}
          disabled
        />
        <ProFormText
          name="dictLabel"
          label="字典标签"
          colProps={{ xs: 24, sm: 12 }}
          placeholder="请输入字典标签"
          rules={[{ required: true, message: '请输入字典标签' }]}
        />
        <ProFormText
          name="dictValue"
          label="字典键值"
          colProps={{ xs: 24, sm: 12 }}
          placeholder="请输入字典键值"
          rules={[{ required: true, message: '请输入字典键值' }]}
        />
        <ProFormDigit
          name="dictSort"
          label="显示排序"
          colProps={{ xs: 24, sm: 12 }}
          min={0}
          fieldProps={{ precision: 0 }}
          rules={[{ required: true, message: '请输入显示排序' }]}
        />
        <ProFormRadio.Group
          name="isDefault"
          label="是否默认"
          colProps={{ xs: 24, sm: 12 }}
          options={toOptions(dict.sys_yes_no)}
        />
        <ProFormTextArea name="remark" label="备注" colProps={{ span: 24 }} placeholder="请输入备注" />
      </ProForm>
    </Modal>
  );
};

export default DictDataForm;
