/**
 * 前端所有 API 请求统一走 /api 前缀，避免与前端路由 (/system/xxx 等) 冲突。
 * pathRewrite 把 /api 去掉再转发到后端实际路径。
 */
const apiProxy = {
  target: 'http://localhost:8080',
  changeOrigin: true,
  pathRewrite: { '^/api': '' },
};

export default {
  dev: {
    '/api': apiProxy,
  },
  test: {
    '/api': apiProxy,
  },
  pre: {
    '/api': apiProxy,
  },
};
