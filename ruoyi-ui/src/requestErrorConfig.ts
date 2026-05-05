import type { RequestOptions } from '@@/plugin-request/request';
import type { RequestConfig } from '@umijs/max';
import { history } from '@umijs/max';
import { message, notification } from 'antd';
import { encryptRequest, decryptResponse } from '@/utils/crypto';

const loginPath = '/user/login';

/**
 * 客户端 ID
 * 后端 sa-token 校验请求头中的 clientid 必须与登录时的 token 中编码的 clientid 一致
 * (对应 sys_client 表中已注册的客户端 id)
 */
export const CLIENT_ID = 'e5cd7e4891bf95d1d19206ce24a7b32e';

/**
 * 需要加密请求体的接口列表 (对应后端 @ApiEncrypt 注解)
 * 格式: "METHOD:path"
 */
const ENCRYPT_APIS = new Set([
  'POST:/auth/login',
  'POST:/auth/register',
  'PUT:/system/user/profile',
  'PUT:/system/user/profile/updatePwd',
]);

/**
 * 判断请求是否需要加密
 */
function shouldEncrypt(method?: string, url?: string): boolean {
  if (!method || !url) return false;
  const upperMethod = method.toUpperCase();
  // 只有 POST 和 PUT 请求才可能需要加密
  if (upperMethod !== 'POST' && upperMethod !== 'PUT') return false;
  // 去掉查询参数后匹配
  const path = url.split('?')[0];
  return ENCRYPT_APIS.has(`${upperMethod}:${path}`);
}

/**
 * 错误处理配置
 * 适配 RuoYi-Vue-Plus 后端的 R<T> 和 TableDataInfo<T> 响应格式
 */
export const errorConfig: RequestConfig = {
  errorConfig: {
    errorHandler: (error: any, opts: any) => {
      if (opts?.skipErrorHandler) throw error;

      if (error.name === 'BizError') {
        const { code, msg } = error.info || {};
        if (code === 401) {
          localStorage.removeItem('Access-Token');
          localStorage.removeItem('Refresh-Token');
          if (history.location.pathname !== loginPath) {
            history.push(loginPath);
          }
          return;
        }
        message.error(msg || '请求失败');
      } else if (error.response) {
        const status = error.response.status;
        if (status === 401) {
          localStorage.removeItem('Access-Token');
          localStorage.removeItem('Refresh-Token');
          if (history.location.pathname !== loginPath) {
            history.push(loginPath);
          }
        } else if (status === 403) {
          notification.error({
            message: '禁止访问',
            description: '您没有权限访问此资源',
          });
        } else if (status === 404) {
          notification.error({
            message: '请求不存在',
            description: '请求的资源不存在',
          });
        } else if (status === 500) {
          notification.error({
            message: '服务器错误',
            description: '服务器发生错误，请稍后重试',
          });
        } else {
          message.error(`请求失败: ${status}`);
        }
      } else if (error.request) {
        message.error('网络异常，请检查网络连接');
      } else {
        message.error('请求配置错误');
      }
    },
  },

  // 请求拦截器
  requestInterceptors: [
    (config: RequestOptions) => {
      if (!config.headers) {
        config.headers = {};
      }
      // 注入 Authorization token
      const token = localStorage.getItem('Access-Token');
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      // 注入 clientid - 后端 sa-token 拦截器要求请求头中的 clientid 与 token 中的 clientid 一致
      config.headers['clientid'] = CLIENT_ID;

      // 对需要加密的接口加密请求体
      if (shouldEncrypt(config.method as string, config.url)) {
        const body = typeof config.data === 'string'
          ? config.data
          : JSON.stringify(config.data || {});
        const { encryptedBody, encryptKey } = encryptRequest(body);
        config.data = encryptedBody;
        config.headers['encrypt-key'] = encryptKey;
        config.headers['Content-Type'] = 'text/plain';
      }

      return config;
    },
  ],

  // 响应拦截器
  responseInterceptors: [
    (response) => {
      let { data } = response as any;

      // 处理加密的响应体
      const encryptKey = response.headers?.['encrypt-key'];
      if (encryptKey && typeof data === 'string') {
        try {
          const decrypted = decryptResponse(data, encryptKey);
          data = JSON.parse(decrypted);
          response.data = data;
        } catch (e) {
          console.error('[响应解密失败]', e);
        }
      }

      // 解包 RuoYi R<T> 和 TableDataInfo<T> 响应格式
      if (data?.code !== undefined) {
        if (data.code === 200) {
          if ('rows' in data && 'total' in data) {
            // TableDataInfo<T> -> ProTable 期望格式
            response.data = {
              data: data.rows,
              total: data.total,
              success: true,
            };
          } else {
            // R<T> -> 解包 data 字段
            response.data = {
              data: data.data,
              success: true,
            };
          }
        } else {
          // 业务错误
          const error: any = new Error(data.msg);
          error.name = 'BizError';
          error.info = { code: data.code, msg: data.msg };
          throw error;
        }
      }
      return response;
    },
  ],
};
