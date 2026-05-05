import {
  ApartmentOutlined,
  AppstoreOutlined,
  BookOutlined,
  ClockCircleOutlined,
  CloudServerOutlined,
  CodeOutlined,
  DatabaseOutlined,
  DesktopOutlined,
  EditOutlined,
  FileTextOutlined,
  LinkOutlined,
  MenuOutlined,
  SafetyOutlined,
  SettingOutlined,
  TeamOutlined,
  ToolOutlined,
  UserOutlined,
} from '@ant-design/icons';
import React from 'react';

const iconMap: Record<string, React.ReactNode> = {
  system: <SettingOutlined />,
  user: <UserOutlined />,
  users: <UserOutlined />,
  peoples: <TeamOutlined />,
  tree: <ApartmentOutlined />,
  monitor: <DesktopOutlined />,
  server: <CloudServerOutlined />,
  cache: <DatabaseOutlined />,
  tool: <ToolOutlined />,
  code: <CodeOutlined />,
  job: <ClockCircleOutlined />,
  dict: <BookOutlined />,
  log: <FileTextOutlined />,
  edit: <EditOutlined />,
  menu: <MenuOutlined />,
  link: <LinkOutlined />,
  role: <SafetyOutlined />,
};

export function getIcon(iconName?: string): React.ReactNode {
  if (!iconName) return undefined;
  const icon = iconMap[iconName.toLowerCase()];
  return icon || <AppstoreOutlined />;
}
