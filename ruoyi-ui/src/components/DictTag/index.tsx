import { Tag } from 'antd';
import React from 'react';
import { useDict } from '@/models/dict';
import { dictColor, getDictItem } from '@/utils/dict';

interface DictTagProps {
  /** 字典类型，如 sys_normal_disable */
  dictType: string;
  /** 字典 value */
  value: string | number | undefined | null;
  /** value 找不到字典项时的兜底文字 */
  fallback?: string;
}

/**
 * 通用字典标签
 *
 * 自动从全局字典缓存中查找 (dictType, value) → (dictLabel, listClass)，
 * 渲染为带颜色的 antd Tag。
 */
const DictTag: React.FC<DictTagProps> = ({ dictType, value, fallback = '-' }) => {
  const dict = useDict(dictType);
  const data = dict[dictType];
  const item = getDictItem(data, value);
  if (!item) {
    return <Tag>{value == null || value === '' ? fallback : String(value)}</Tag>;
  }
  return <Tag color={dictColor(item.listClass) || 'default'}>{item.dictLabel}</Tag>;
};

export default DictTag;
