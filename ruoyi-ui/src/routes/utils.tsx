import React, { Suspense, lazy } from 'react';
import { getIcon } from './iconMap';
import InnerLink from '@/components/InnerLink';
import { PageContainer } from '@ant-design/pro-components';
import { Spin } from 'antd';

interface UmiRoute {
  path: string;
  name?: string;
  icon?: React.ReactNode;
  component?: React.ReactNode;
  redirect?: string;
  hideInMenu?: boolean;
  routes?: UmiRoute[];
  [key: string]: any;
}

const Loading = () => (
  <PageContainer>
    <div style={{ textAlign: 'center', padding: '120px 0' }}>
      <Spin size="large" />
    </div>
  </PageContainer>
);

const Placeholder = ({ title }: { title?: string }) => (
  <PageContainer title={title || '页面'}>
    <div style={{ textAlign: 'center', padding: '120px 0', color: '#999' }}>
      {title ? `${title} - ` : ''}页面开发中...
    </div>
  </PageContainer>
);

// 显式懒加载映射
const lazyMap: Record<string, React.LazyExoticComponent<React.FC<any>>> = {
  // system
  'system/user/index': lazy(() => import('@/pages/system/user/index')),
  'system/user/authRole': lazy(() => import('@/pages/system/user/authRole')),
  'system/role/index': lazy(() => import('@/pages/system/role/index')),
  'system/role/authUser': lazy(() => import('@/pages/system/role/authUser')),
  'system/menu/index': lazy(() => import('@/pages/system/menu/index')),
  'system/dept/index': lazy(() => import('@/pages/system/dept/index')),
  'system/post/index': lazy(() => import('@/pages/system/post/index')),
  'system/dict/index': lazy(() => import('@/pages/system/dict/index')),
  'system/dict/data': lazy(() => import('@/pages/system/dict/data/index')),
  'system/dict/data/index': lazy(() => import('@/pages/system/dict/data/index')),
  'system/config/index': lazy(() => import('@/pages/system/config/index')),
  'system/notice/index': lazy(() => import('@/pages/system/notice/index')),
  'system/log/index': lazy(() => import('@/pages/system/log/index')),
  'system/oss/index': lazy(() => import('@/pages/system/oss/index')),
  'system/oss/config': lazy(() => import('@/pages/system/oss/config')),
  'system/client/index': lazy(() => import('@/pages/system/client/index')),
  'system/tenant/index': lazy(() => import('@/pages/system/tenant/index')),
  'system/tenantPackage/index': lazy(() => import('@/pages/system/tenantPackage/index')),

  // monitor
  'monitor/online/index': lazy(() => import('@/pages/monitor/online/index')),
  'monitor/job/index': lazy(() => import('@/pages/monitor/job/index')),
  'monitor/server/index': lazy(() => import('@/pages/monitor/server/index')),
  'monitor/cache/index': lazy(() => import('@/pages/monitor/cache/index')),
  'monitor/operlog/index': lazy(() => import('@/pages/monitor/operlog/index')),
  'monitor/logininfor/index': lazy(() => import('@/pages/monitor/logininfor/index')),
  'monitor/admin/index': lazy(() => import('@/pages/monitor/admin/index')),
  'monitor/snailjob/index': lazy(() => import('@/pages/monitor/snailjob/index')),

  // tool
  'tool/gen/index': lazy(() => import('@/pages/tool/gen/index')),
  'tool/gen/editTable': lazy(() => import('@/pages/tool/gen/editTable')),

  // demo
  'demo/demo/index': lazy(() => import('@/pages/demo/demo/index')),
  'demo/tree/index': lazy(() => import('@/pages/demo/tree/index')),
};

function resolveComponent(component: string, title?: string): React.ReactNode {
  if (component === 'InnerLink') {
    return <InnerLink src="" />;
  }
  const LazyComp = lazyMap[component];
  if (LazyComp) {
    return (
      <Suspense fallback={<Loading />}>
        <LazyComp />
      </Suspense>
    );
  }
  return <Placeholder title={title} />;
}

/**
 * 将 RuoYi RouterVo 转换为 UmiJS 路由格式
 */
export function convertRoutes(
  routers: RuoYi.RouterVo[],
  parentPath: string = '',
): UmiRoute[] {
  const routes: UmiRoute[] = [];

  for (const router of routers) {
    const isExternal = /^https?:\/\//i.test(router.path || '') ||
      /^https?:\/\//i.test(router.meta?.link || '');

    let fullPath: string;
    if (isExternal) {
      // 外链 - 直接使用 link 或 path 中的 URL
      fullPath = router.meta?.link || router.path;
    } else if (parentPath) {
      fullPath = `${parentPath}/${router.path}`.replace(/\/+/g, '/');
    } else {
      fullPath = router.path.startsWith('/') ? router.path : `/${router.path}`;
    }

    const route: UmiRoute = {
      path: fullPath,
      name: router.meta?.title,
      hideInMenu: router.hidden,
    };

    if (router.meta?.icon) {
      route.icon = getIcon(router.meta.icon);
    }

    if (isExternal) {
      // 外链：标记 target=_blank，layout 的 menuItemRender 会渲染为新窗口链接
      route.target = '_blank';
    } else if (router.component === 'Layout' || router.component === 'ParentView') {
      // 目录类型 - 不设置 component
    } else if (router.component === 'InnerLink') {
      route.component = InnerLink;
      if (router.meta?.link) {
        route.path = `${fullPath}?src=${encodeURIComponent(router.meta.link)}`;
      }
    } else if (router.component) {
      route.component = resolveComponent(router.component, router.meta?.title);
    }

    // 处理重定向
    if (router.redirect && router.redirect !== 'noRedirect') {
      route.redirect = router.redirect.startsWith('/')
        ? router.redirect
        : `${fullPath}/${router.redirect}`.replace(/\/+/g, '/');
    }

    // 处理子路由
    if (router.children && router.children.length > 0) {
      route.routes = convertRoutes(router.children, fullPath);
      // 目录无 redirect 时重定向到第一个可见子项
      if (!route.redirect && route.routes.length > 0) {
        const firstVisible = route.routes.find((r) => !r.hideInMenu);
        if (firstVisible) {
          route.redirect = firstVisible.path;
        }
      }
    }

    routes.push(route);
  }

  return routes;
}
