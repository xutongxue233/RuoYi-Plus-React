import { AvatarDropdown, AvatarName, Footer } from '@/components';
import { getUserInfo, getRouters } from '@/services/ruoyi';
import { convertRoutes } from '@/routes/utils';
import { LinkOutlined } from '@ant-design/icons';
import type { Settings as LayoutSettings } from '@ant-design/pro-components';
import { SettingDrawer } from '@ant-design/pro-components';
import type { RequestConfig, RunTimeLayoutConfig } from '@umijs/max';
import { history, Link, Navigate } from '@umijs/max';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import React from 'react';
import defaultSettings from '../config/defaultSettings';
import { errorConfig } from './requestErrorConfig';

dayjs.extend(relativeTime);

const isDev = process.env.NODE_ENV === 'development';
const loginPath = '/user/login';

/**
 * 动态路由缓存 - render 阶段预取，patchClientRoutes 阶段同步注入
 */
let dynamicRoutesCache: any[] = [];

/**
 * render 钩子 - 在 React 渲染之前先获取动态路由
 */
export function render(oldRender: () => void) {
  const token = localStorage.getItem('Access-Token');
  if (!token) {
    oldRender();
    return;
  }
  getRouters()
    .then((res) => {
      dynamicRoutesCache = convertRoutes(res.data || []);
    })
    .catch((e) => {
      console.error('[render] 获取动态路由失败:', e);
    })
    .finally(() => {
      oldRender();
    });
}

/**
 * 把嵌套的动态路由扁平化为 react-router 顶层路由 (path 为绝对路径)
 */
function flattenForRouter(rs: any[]): any[] {
  const flat: any[] = [];
  for (const r of rs) {
    if (r.component) {
      flat.push({ path: r.path, element: r.component });
    } else if (r.redirect) {
      flat.push({ path: r.path, element: <Navigate to={r.redirect} replace /> });
    }
    if (r.routes && r.routes.length) {
      flat.push(...flattenForRouter(r.routes));
    }
  }
  return flat;
}

/**
 * patchClientRoutes - 把动态路由注入到根 layout route 的 children 下
 * 这样动态页面会被 ProLayout 包裹（含侧边栏和头部）
 */
export function patchClientRoutes({ routes }: { routes: any[] }) {
  if (!dynamicRoutesCache.length) return;
  const flat = flattenForRouter(dynamicRoutesCache);
  const layoutRoute = routes.find(
    (r) => r.isLayout || r.id === 'ant-design-pro-layout',
  );
  if (layoutRoute) {
    if (!layoutRoute.children) layoutRoute.children = [];
    layoutRoute.children.unshift(...flat);
  } else {
    routes.unshift(...flat);
  }
}

export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: RuoYi.SysUserVo;
  permissions?: string[];
  roles?: string[];
  loading?: boolean;
  fetchUserInfo?: () => Promise<RuoYi.UserInfo | undefined>;
}> {
  const fetchUserInfo = async () => {
    try {
      const token = localStorage.getItem('Access-Token');
      if (!token) {
        history.push(loginPath);
        return undefined;
      }
      const res = await getUserInfo();
      return res.data;
    } catch (_error) {
      history.push(loginPath);
    }
    return undefined;
  };

  const { location } = history;
  if (location.pathname !== loginPath) {
    const userInfo = await fetchUserInfo();
    if (userInfo) {
      return {
        fetchUserInfo,
        currentUser: userInfo.user,
        permissions: userInfo.permissions,
        roles: userInfo.roles,
        settings: defaultSettings as Partial<LayoutSettings>,
      };
    }
  }
  return {
    fetchUserInfo,
    settings: defaultSettings as Partial<LayoutSettings>,
  };
}

export const layout: RunTimeLayoutConfig = ({
  initialState,
  setInitialState,
}) => {
  return {
    avatarProps: {
      src: initialState?.currentUser?.avatar,
      title: <AvatarName />,
      render: (_, avatarChildren) => {
        return <AvatarDropdown>{avatarChildren}</AvatarDropdown>;
      },
    },
    waterMarkProps: {
      content: initialState?.currentUser?.nickName,
    },
    footerRender: () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      const token = localStorage.getItem('Access-Token');
      if (!token && location.pathname !== loginPath) {
        history.push(loginPath);
      }
    },
    menuDataRender: (menuData) => {
      if (!dynamicRoutesCache.length) return menuData;
      return [...menuData, ...dynamicRoutesCache];
    },
    menuItemRender: (item, dom) => {
      // 外链菜单 (target=_blank) 用 a 标签新窗口打开
      if (item.target === '_blank' && item.path) {
        return (
          <a href={item.path} target="_blank" rel="noreferrer">
            {dom}
          </a>
        );
      }
      // 内部菜单用 Link 跳转
      if (item.path) {
        return <Link to={item.path}>{dom}</Link>;
      }
      return dom;
    },
    links: isDev
      ? [
          <Link key="openapi" to="/umi/plugin/openapi" target="_blank">
            <LinkOutlined />
            <span>OpenAPI 文档</span>
          </Link>,
        ]
      : [],
    menuHeaderRender: undefined,
    childrenRender: (children) => {
      return (
        <>
          {children}
          {isDev && (
            <SettingDrawer
              disableUrlParams
              enableDarkTheme
              settings={initialState?.settings}
              onSettingChange={(settings) => {
                setInitialState((preInitialState) => ({
                  ...preInitialState,
                  settings,
                }));
              }}
            />
          )}
        </>
      );
    },
    ...initialState?.settings,
  };
};

export const request: RequestConfig = {
  baseURL: '/api',
  ...errorConfig,
};
