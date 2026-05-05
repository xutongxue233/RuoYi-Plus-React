// 动态路由缓存状态管理
// 从 app.tsx 中抽离出来以避免循环依赖

import { getRouters } from '@/services/ruoyi';
import { convertRoutes } from '@/routes/utils';

let cachedDynamicRoutes: any[] | null = null;
let routesInjected = false;

/**
 * 获取并缓存动态路由
 */
export async function getDynamicRoutes(): Promise<any[]> {
  if (!cachedDynamicRoutes) {
    const res = await getRouters();
    cachedDynamicRoutes = convertRoutes(res.data);
  }
  return cachedDynamicRoutes;
}

/**
 * 动态路由是否已注入
 */
export function isRoutesInjected(): boolean {
  return routesInjected;
}

/**
 * 标记路由已注入
 */
export function markRoutesInjected(): void {
  routesInjected = true;
}

/**
 * 重置动态路由缓存 (在登出时调用)
 */
export function resetDynamicRoutes(): void {
  cachedDynamicRoutes = null;
  routesInjected = false;
}
