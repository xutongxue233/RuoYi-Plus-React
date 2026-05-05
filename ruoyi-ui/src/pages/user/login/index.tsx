import { Footer } from '@/components';
import { getCaptcha, getTenantList, login } from '@/services/ruoyi';
import { LockOutlined, SafetyOutlined, UserOutlined } from '@ant-design/icons';
import {
  LoginForm,
  ProFormCheckbox,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { Helmet, useModel } from '@umijs/max';
import { App, Image, Spin } from 'antd';
import { createStyles } from 'antd-style';
import CryptoJS from 'crypto-js';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import Settings from '../../../../config/defaultSettings';

/** 记住密码本地存储 key */
const REMEMBER_KEY = 'login.rememberMe';
/** 本地 AES 加密 key（仅用于避免明文存储密码，长度 16/24/32 任选） */
const LOCAL_AES_KEY = 'ruoyi-vue-plus-rb';

/** 安全编码：把字符串转为 base64 后存储 */
const encodePassword = (raw: string): string => {
  try {
    const keyBytes = CryptoJS.enc.Utf8.parse(LOCAL_AES_KEY.padEnd(16, '0').slice(0, 16));
    return CryptoJS.AES.encrypt(raw, keyBytes, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    }).toString();
  } catch {
    return '';
  }
};

const decodePassword = (cipher: string): string => {
  try {
    const keyBytes = CryptoJS.enc.Utf8.parse(LOCAL_AES_KEY.padEnd(16, '0').slice(0, 16));
    return CryptoJS.AES.decrypt(cipher, keyBytes, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    }).toString(CryptoJS.enc.Utf8);
  } catch {
    return '';
  }
};

interface RememberedLogin {
  username: string;
  password: string; // AES 加密后的
  tenantId?: string | number;
}

const readRemembered = (): RememberedLogin | null => {
  try {
    const raw = localStorage.getItem(REMEMBER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeRemembered = (data: RememberedLogin) => {
  try {
    localStorage.setItem(REMEMBER_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
};

const clearRemembered = () => {
  try {
    localStorage.removeItem(REMEMBER_KEY);
  } catch {
    // ignore
  }
};

const useStyles = createStyles(({ token }) => {
  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'auto',
      backgroundImage:
        "url('https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/V-_oS6r-i7wAAAAAAAAAAAAAFl94AQBr')",
      backgroundSize: '100% 100%',
    },
    captchaImg: {
      cursor: 'pointer',
      height: 32,
    },
  };
});

const Login: React.FC = () => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const { styles } = useStyles();
  const { message } = App.useApp();
  const [captchaData, setCaptchaData] = useState<RuoYi.CaptchaResult>({
    captchaEnabled: false,
  });
  const [tenantList, setTenantList] = useState<RuoYi.TenantInfo[]>([]);
  const [tenantEnabled, setTenantEnabled] = useState(false);
  const [defaultTenantId, setDefaultTenantId] = useState<string | number | undefined>();
  const [loading, setLoading] = useState(false);

  /** 进入页面时一次性读取记住的账号密码 */
  const remembered = useMemo(() => readRemembered(), []);
  const rememberedPassword = useMemo(
    () => (remembered?.password ? decodePassword(remembered.password) : ''),
    [remembered],
  );

  const fetchCaptcha = useCallback(async () => {
    try {
      const res = await getCaptcha();
      setCaptchaData(res.data);
    } catch (e) {
      console.error('获取验证码失败', e);
    }
  }, []);

  const fetchTenantList = useCallback(async () => {
    try {
      const res = await getTenantList();
      const data = res.data;
      setTenantEnabled(data.tenantEnabled);
      setTenantList(data.voList || []);
      // 自动选择第一个租户作为默认值
      if (data.tenantEnabled && data.voList && data.voList.length > 0) {
        setDefaultTenantId(data.voList[0].tenantId);
      }
    } catch (e) {
      console.error('获取租户列表失败', e);
    }
  }, []);

  useEffect(() => {
    fetchCaptcha();
    fetchTenantList();
  }, [fetchCaptcha, fetchTenantList]);

  const fetchUserInfo = async () => {
    const userInfo = await initialState?.fetchUserInfo?.();
    if (userInfo) {
      flushSync(() => {
        setInitialState((s) => ({
          ...s,
          currentUser: userInfo.user,
          permissions: userInfo.permissions,
          roles: userInfo.roles,
        }));
      });
    }
  };

  const handleSubmit = async (values: {
    username: string;
    password: string;
    code?: string;
    uuid?: string;
    tenantId?: string | number;
    rememberMe?: boolean;
  }) => {
    setLoading(true);
    try {
      const loginData: any = {
        username: values.username,
        password: values.password,
      };
      if (captchaData.captchaEnabled) {
        loginData.code = values.code;
        loginData.uuid = captchaData.uuid;
      }
      // 多租户启用时必须传 tenantId
      if (tenantEnabled) {
        loginData.tenantId = values.tenantId || defaultTenantId;
      }

      const res = await login(loginData);
      const loginResult = res.data;

      // 存储 token
      localStorage.setItem('Access-Token', loginResult.access_token);
      localStorage.setItem('Refresh-Token', loginResult.refresh_token);

      // 处理"记住密码"
      if (values.rememberMe) {
        writeRemembered({
          username: values.username,
          password: encodePassword(values.password),
          tenantId: tenantEnabled ? values.tenantId || defaultTenantId : undefined,
        });
      } else {
        clearRemembered();
      }

      message.success('登录成功');
      await fetchUserInfo();
      const urlParams = new URL(window.location.href).searchParams;
      window.location.href = urlParams.get('redirect') || '/';
    } catch (error: any) {
      message.error(error?.message || '登录失败，请重试');
      // 验证码错误时刷新验证码
      if (captchaData.captchaEnabled) {
        fetchCaptcha();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>
          {'登录'}
          {Settings.title && ` - ${Settings.title}`}
        </title>
      </Helmet>
      <div
        style={{
          flex: '1',
          padding: '32px 0',
        }}
      >
        <Spin spinning={loading}>
          <LoginForm
            contentStyle={{
              minWidth: 280,
              maxWidth: '75vw',
            }}
            logo={<img alt="logo" src="/logo.svg" />}
            title={Settings.title}
            subTitle="若依管理系统"
            initialValues={{
              rememberMe: !!remembered,
              username: remembered?.username,
              password: rememberedPassword,
              tenantId: remembered?.tenantId ?? defaultTenantId,
            }}
            onFinish={async (values) => {
              await handleSubmit(values);
            }}
          >
            {tenantEnabled && tenantList.length > 0 && (
              <ProFormSelect
                name="tenantId"
                fieldProps={{
                  size: 'large',
                }}
                options={tenantList.map((t) => ({
                  label: t.companyName,
                  value: t.tenantId,
                }))}
                placeholder="请选择租户"
              />
            )}
            <ProFormText
              name="username"
              fieldProps={{
                size: 'large',
                prefix: <UserOutlined />,
              }}
              placeholder="用户名"
              rules={[
                {
                  required: true,
                  message: '请输入用户名！',
                },
              ]}
            />
            <ProFormText.Password
              name="password"
              fieldProps={{
                size: 'large',
                prefix: <LockOutlined />,
              }}
              placeholder="密码"
              rules={[
                {
                  required: true,
                  message: '请输入密码！',
                },
              ]}
            />
            {captchaData.captchaEnabled && (
              <div style={{ display: 'flex', gap: 8 }}>
                <ProFormText
                  name="code"
                  fieldProps={{
                    size: 'large',
                    prefix: <SafetyOutlined />,
                  }}
                  placeholder="验证码"
                  rules={[
                    {
                      required: true,
                      message: '请输入验证码！',
                    },
                  ]}
                  style={{ flex: 1 }}
                />
                {captchaData.img && (
                  <Image
                    src={`data:image/gif;base64,${captchaData.img}`}
                    className={styles.captchaImg}
                    preview={false}
                    onClick={fetchCaptcha}
                    alt="验证码"
                  />
                )}
              </div>
            )}
            <div
              style={{
                marginBottom: 24,
              }}
            >
              <ProFormCheckbox noStyle name="rememberMe">
                记住密码
              </ProFormCheckbox>
            </div>
          </LoginForm>
        </Spin>
      </div>
      <Footer />
    </div>
  );
};

export default Login;
