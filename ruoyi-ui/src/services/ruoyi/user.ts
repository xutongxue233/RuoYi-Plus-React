import { request } from '@umijs/max';

/** 获取当前用户信息 */
export async function getUserInfo() {
  return request<RuoYi.UserInfo>('/system/user/getInfo', {
    method: 'GET',
  });
}

/** 获取路由菜单 */
export async function getRouters() {
  return request<RuoYi.RouterVo[]>('/system/menu/getRouters', {
    method: 'GET',
  });
}

/** 退出登录 */
export async function outLogin() {
  return request<Record<string, any>>('/auth/logout', {
    method: 'POST',
  });
}
