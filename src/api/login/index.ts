import { getRuntimeEnv } from '@/config/env';
import { encryptPassword } from '@/utils/passwordCrypto';
import request from '@/utils/request';
import { Session, STORAGE_KEYS } from '@/utils/storage';

const FORM_CONTENT_TYPE = 'application/x-www-form-urlencoded';

export enum OAuth2ClientType {
  PASSWORD = 'oauth2PasswordClient',
  MOBILE = 'oauth2MobileClient',
  SOCIAL = 'oauth2SocialClient',
}

export enum LoginTypeEnum {
  PASSWORD,
  MOBILE,
  REGISTER,
  EXPIRE,
  QRCODE,
  FORGET,
}

export enum LoginErrorEnum {
  CREDENTIALS_EXPIRED = 'credentials_expired',
}

export enum SocialLoginEnum {
  SMS = 'SMS',
  APP_SMS = 'APP-SMS',
  QQ = 'QQ',
  WECHAT = 'WX',
  DINGTALK = 'DINGTALK',
  WEIXIN_CP = 'WEIXIN_CP',
  MINI_APP = 'MINI',
  GITEE = 'GITEE',
  OSC = 'OSC',
}

export interface PasswordLoginParams {
  username: string;
  password: string;
  randomStr?: string;
  code?: string;
  grant_type?: string;
  scope?: string;
}

export interface SendMobileCodeParams {
  mobile: string;
  registered?: boolean;
  captchaType: string;
  captchaVerification: string;
}

export interface OAuthTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  token_type?: string;
}

function getBasicAuth(clientType: OAuth2ClientType): string {
  const clientSecret = getRuntimeEnv()[clientType];
  const basicAuth = `Basic ${window.btoa(clientSecret)}`;
  Session.set(STORAGE_KEYS.BASIC_AUTH, basicAuth);
  return basicAuth;
}

export function login(data: PasswordLoginParams): Promise<OAuthTokenResponse> {
  const basicAuth = getBasicAuth(OAuth2ClientType.PASSWORD);
  const encPassword = encryptPassword(data.password);
  const { username, randomStr, code, grant_type = 'password', scope = 'server' } = data;

  return request({
    url: '/auth/oauth2/token',
    method: 'post',
    params: { username, randomStr, code, grant_type, scope },
    data: { password: encPassword },
    headers: {
      skipToken: true,
      Authorization: basicAuth,
      'Content-Type': FORM_CONTENT_TYPE,
      'Enc-Flag': 'false',
    },
  });
}

export function loginByMobile(mobile: string, code: string): Promise<OAuthTokenResponse> {
  const basicAuth = getBasicAuth(OAuth2ClientType.MOBILE);

  return request({
    url: '/auth/oauth2/token',
    method: 'post',
    params: {
      mobile: `${SocialLoginEnum.SMS}@${mobile}`,
      code,
      grant_type: 'mobile',
      scope: 'server',
    },
    headers: {
      skipToken: true,
      Authorization: basicAuth,
      'Content-Type': FORM_CONTENT_TYPE,
    },
  });
}

export function loginBySocial(state: SocialLoginEnum, code: string): Promise<OAuthTokenResponse> {
  const basicAuth = getBasicAuth(OAuth2ClientType.SOCIAL);

  return request({
    url: '/auth/oauth2/token',
    method: 'post',
    params: {
      mobile: `${state}@${code}`,
      code,
      grant_type: 'mobile',
      scope: 'server',
    },
    headers: {
      skipToken: true,
      Authorization: basicAuth,
      'Content-Type': FORM_CONTENT_TYPE,
    },
  });
}

export function sendMobileCode(params: SendMobileCodeParams) {
  const { mobile, registered = true, captchaType, captchaVerification } = params;
  return request({
    url: '/admin/sysMessage/send/smsCode',
    method: 'get',
    params: { mobile, registered, captchaType, captchaVerification },
  });
}

export function refreshTokenApi(refreshToken: string): Promise<OAuthTokenResponse> {
  const basicAuth =
    Session.get<string>(STORAGE_KEYS.BASIC_AUTH) || getBasicAuth(OAuth2ClientType.PASSWORD);

  return request({
    url: '/auth/oauth2/token',
    method: 'post',
    params: {
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
      scope: 'server',
    },
    headers: {
      skipToken: true,
      Authorization: basicAuth,
      'Content-Type': FORM_CONTENT_TYPE,
    },
  });
}

let tokenRefreshing = false;

export async function checkToken(onRefresh: () => Promise<unknown>): Promise<boolean> {
  try {
    const basicAuth = Session.get<string>(STORAGE_KEYS.BASIC_AUTH) || '';
    const response: any = await request({
      url: '/auth/token/check_token',
      method: 'get',
      params: { token: Session.getToken() },
      headers: {
        skipToken: true,
        Authorization: basicAuth,
        'Content-Type': FORM_CONTENT_TYPE,
      },
    });

    if (!response || response.code === 1) {
      return true;
    }

    const expire = Date.parse(response?.data?.expiresAt);
    if (!expire) return false;

    const remainingMs = expire - Date.now();
    const HALF_HOUR_MS = 30 * 60 * 1000;

    if (remainingMs <= HALF_HOUR_MS && !tokenRefreshing) {
      tokenRefreshing = true;
      try {
        await onRefresh();
      } catch {
        return true;
      } finally {
        tokenRefreshing = false;
      }
    }

    return false;
  } catch {
    return true;
  }
}

export function getUserInfo(): Promise<{ data: any }> {
  return request({
    url: '/admin/user/info',
    method: 'get',
  });
}

export function logout() {
  return request({
    url: '/auth/token/logout',
    method: 'delete',
  });
}
