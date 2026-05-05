import { request } from '@umijs/max';
import { CLIENT_ID } from '@/requestErrorConfig';

/** 获取验证码 */
export async function getCaptcha() {
  return request<RuoYi.CaptchaResult>('/auth/code', {
    method: 'GET',
  });
}

/** 登录 */
export async function login(body: {
  username: string;
  password: string;
  code?: string;
  uuid?: string;
  tenantId?: string | number;
}) {
  return request<RuoYi.LoginResult>('/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: {
      clientId: CLIENT_ID,
      grantType: 'password',
      ...body,
    },
  });
}

/** 获取租户列表 */
export async function getTenantList() {
  return request<RuoYi.TenantListResult>('/auth/tenant/list', {
    method: 'GET',
  });
}
