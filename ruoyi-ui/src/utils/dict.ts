import type { ProSchemaValueEnumObj } from '@ant-design/pro-components';

/**
 * 后端 listClass 值映射到 antd Tag color
 *
 * RuoYi 后端的 listClass 字段对应 Element-Plus 的 Tag type，
 * 这里转换为 antd Tag 可识别的色值。
 */
const LIST_CLASS_TO_ANTD_COLOR: Record<string, string> = {
  primary: 'blue',
  success: 'green',
  info: 'cyan',
  warning: 'orange',
  danger: 'red',
  default: 'default',
};

/**
 * 后端 listClass 值映射到 ProTable valueEnum 的 status
 * 使 ProTable 表格显示带状态点的彩色标签。
 */
const LIST_CLASS_TO_PRO_STATUS: Record<string, string> = {
  primary: 'Processing',
  success: 'Success',
  info: 'Default',
  warning: 'Warning',
  danger: 'Error',
  default: 'Default',
};

/** 把 listClass 转换为 antd Tag color */
export function dictColor(listClass?: string): string | undefined {
  if (!listClass) return undefined;
  return LIST_CLASS_TO_ANTD_COLOR[listClass] || listClass;
}

/** 把字典数据转换为 ProTable valueEnum */
export function toValueEnum(data: RuoYi.SysDictDataVo[] | undefined): ProSchemaValueEnumObj {
  const enumObj: ProSchemaValueEnumObj = {};
  (data || []).forEach((item) => {
    enumObj[item.dictValue] = {
      text: item.dictLabel,
      status: item.listClass ? LIST_CLASS_TO_PRO_STATUS[item.listClass] || 'Default' : 'Default',
    };
  });
  return enumObj;
}

/** 把字典数据转换为 Select / Radio options */
export function toOptions(
  data: RuoYi.SysDictDataVo[] | undefined,
): { label: string; value: string }[] {
  return (data || []).map((item) => ({ label: item.dictLabel, value: item.dictValue }));
}

/** 根据字典 value 获取对应的字典项 */
export function getDictItem(
  data: RuoYi.SysDictDataVo[] | undefined,
  value: string | number | undefined | null,
): RuoYi.SysDictDataVo | undefined {
  if (value === undefined || value === null) return undefined;
  const v = String(value);
  return (data || []).find((item) => item.dictValue === v);
}

/** 根据字典 value 获取标签文本 */
export function getDictLabel(
  data: RuoYi.SysDictDataVo[] | undefined,
  value: string | number | undefined | null,
  fallback = '',
): string {
  return getDictItem(data, value)?.dictLabel ?? fallback;
}
