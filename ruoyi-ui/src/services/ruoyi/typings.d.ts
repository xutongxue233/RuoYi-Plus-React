declare namespace RuoYi {
  /** 标准响应结构 */
  type R<T = any> = {
    code: number;
    msg: string;
    data: T;
  };

  /** 分页响应结构 */
  type TableDataInfo<T = any> = {
    code: number;
    msg: string;
    total: number;
    rows: T[];
  };

  /** 登录响应 */
  type LoginResult = {
    access_token: string;
    refresh_token: string;
    expire_in: number;
    refresh_expire_in: number;
    client_id: string;
    scope: string;
    openid: string;
  };

  /** 验证码响应 */
  type CaptchaResult = {
    captchaEnabled: boolean;
    uuid?: string;
    img?: string;
  };

  /** 租户信息 */
  type TenantInfo = {
    tenantId: string | number;
    companyName: string;
    domain?: string;
  };

  /** 租户列表响应 */
  type TenantListResult = {
    tenantEnabled: boolean;
    voList: TenantInfo[];
  };

  /** 用户信息响应 */
  type UserInfo = {
    user: SysUserVo;
    permissions: string[];
    roles: string[];
  };

  /** 系统用户 */
  type SysUserVo = {
    userId: number;
    tenantId?: string;
    deptId?: number;
    userName: string;
    nickName: string;
    userType?: string;
    email?: string;
    phonenumber?: string;
    sex?: string;
    avatar?: string;
    status?: string;
    delFlag?: string;
    loginIp?: string;
    loginDate?: string;
    createTime?: string;
    remark?: string;
    deptName?: string;
    roles?: any[];
    roleIds?: number[];
    postIds?: number[];
    roleId?: number;
    admin?: boolean;
  };

  /** 路由信息 */
  type RouterVo = {
    name: string;
    path: string;
    hidden: boolean;
    redirect: string;
    component: string;
    query?: string;
    alwaysShow?: boolean;
    meta: {
      title: string;
      icon: string;
      noCache: boolean;
      link: string | null;
      activeMenu?: string;
    };
    children?: RouterVo[];
  };

  /** 字典数据 */
  type SysDictDataVo = {
    dictCode: number;
    dictSort: number;
    dictLabel: string;
    dictValue: string;
    dictType: string;
    cssClass?: string;
    listClass?: string;
    isDefault?: string;
    remark?: string;
    createTime?: string;
  };
}
