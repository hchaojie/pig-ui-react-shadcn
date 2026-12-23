import axios from 'axios';
import { getRuntimeEnv } from '@/config/env';
import { decrypt } from '@/utils/apiCrypto';
import { Session } from '@/utils/storage';
import { adaptationUrl } from '@/utils/url';

export interface RemoteI18nPayload {
  site?: Record<string, any>;
  i18n?: Record<string, any>;
  [locale: string]: any;
}

/**
 * 获取远程多语言词条与站点全局配置（无需登录）
 * 与原 pig-ui 保持一致：调用 /admin/system/config 且使用原生 axios，
 * 避免未登录或后端未开启配置接口时触发全局 424 令牌过期弹窗。
 */
export async function fetchRemoteI18nInfo(): Promise<{ data: RemoteI18nPayload }> {
  const env = getRuntimeEnv();
  const headers: Record<string, string> = {};

  const token = Session.getToken();
  if (token && token !== 'demo-access-token') {
    headers.Authorization = `Bearer ${token}`;
  }
  if (env.grayVersion) {
    headers.VERSION = env.grayVersion;
  }

  const path = adaptationUrl('/admin/system/config') || '/admin/system/config';
  const url = `${env.apiUrl.replace(/\/$/, '')}${path}`;
  const res = await axios.get(url, { headers, timeout: env.requestTimeout });

  if (typeof res.data?.encryption === 'string') {
    return decrypt<{ data: RemoteI18nPayload }>(res.data.encryption) ?? res.data;
  }
  return res.data;
}
