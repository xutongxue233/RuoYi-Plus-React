import { MoreOutlined } from '@ant-design/icons';
import { Divider, Dropdown, Modal, Popconfirm, Space } from 'antd';
import type { ItemType } from 'antd/es/menu/interface';
import React from 'react';

/** 单个操作配置 */
export interface TableActionItem {
  /** 唯一 key */
  key: string;
  /** 显示文本 */
  label: React.ReactNode;
  /** 可选图标 */
  icon?: React.ReactNode;
  /** 危险操作（红色 + 确认弹窗） */
  danger?: boolean;
  /** 是否隐藏 */
  hidden?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 二次确认配置 */
  confirm?: {
    title: string;
    description?: string;
    okText?: string;
    cancelText?: string;
  };
  /** 点击回调 */
  onClick?: () => void | Promise<void>;
}

interface TableActionsProps {
  /** 全部操作 */
  actions: TableActionItem[];
  /** 直显个数，超出折叠至「更多」Dropdown，默认 3 */
  max?: number;
}

/** 渲染直显的单个操作（含 Popconfirm 包装） */
const renderInline = (item: TableActionItem) => {
  const style: React.CSSProperties = {
    color: item.danger ? '#ff4d4f' : undefined,
    cursor: item.disabled ? 'not-allowed' : 'pointer',
    opacity: item.disabled ? 0.5 : 1,
    pointerEvents: item.disabled ? 'none' : 'auto',
  };

  const content = (
    <span style={style}>
      {item.icon}
      {item.icon ? ' ' : null}
      {item.label}
    </span>
  );

  if (item.confirm && !item.disabled) {
    return (
      <Popconfirm
        key={item.key}
        title={item.confirm.title}
        description={item.confirm.description}
        okText={item.confirm.okText ?? '确定'}
        cancelText={item.confirm.cancelText ?? '取消'}
        onConfirm={() => item.onClick?.()}
      >
        <a>{content}</a>
      </Popconfirm>
    );
  }

  return (
    <a
      key={item.key}
      onClick={(e) => {
        e.stopPropagation();
        if (!item.disabled) item.onClick?.();
      }}
    >
      {content}
    </a>
  );
};

/**
 * 通用表格操作列组件
 * - 前 max 个按钮直显，超出部分折叠到「更多」 Dropdown
 * - 支持二次确认 / 危险样式 / 图标 / 隐藏 / 禁用
 */
const TableActions: React.FC<TableActionsProps> = ({ actions, max = 3 }) => {
  const visible = actions.filter((a) => !a.hidden);
  if (visible.length === 0) return null;

  const inline = visible.slice(0, max);
  const overflow = visible.slice(max);

  const dropdownItems: ItemType[] = overflow.map((item) => ({
    key: item.key,
    label: item.label,
    icon: item.icon,
    danger: item.danger,
    disabled: item.disabled,
    onClick: () => {
      if (item.disabled) return;
      if (item.confirm) {
        Modal.confirm({
          title: item.confirm.title,
          content: item.confirm.description,
          okText: item.confirm.okText ?? '确定',
          cancelText: item.confirm.cancelText ?? '取消',
          okButtonProps: item.danger ? { danger: true } : undefined,
          onOk: () => item.onClick?.(),
        });
      } else {
        item.onClick?.();
      }
    },
  }));

  return (
    <Space split={<Divider type="vertical" style={{ margin: 0 }} />} size={4}>
      {inline.map(renderInline)}
      {overflow.length > 0 && (
        <Dropdown menu={{ items: dropdownItems }} trigger={['click', 'hover']}>
          <a onClick={(e) => e.preventDefault()}>
            更多 <MoreOutlined />
          </a>
        </Dropdown>
      )}
    </Space>
  );
};

export default TableActions;
