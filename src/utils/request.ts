import axios, { type AxiosInstance, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import qs from 'qs';
import { getRuntimeEnv } from '@/config/env';
import { decrypt, encryptRequestParams, wrapEncryption } from '@/utils/apiCrypto';
import { Session } from '@/utils/storage';
import { adaptationUrl } from '@/utils/url';

export enum CommonHeaderEnum {
  ENC_FLAG = 'Enc-Flag',
  AUTHORIZATION = 'Authorization',
  VERSION = 'VERSION',
}

export type SessionExpiredHandler = () => void | Promise<void>;

let sessionExpiredHandler: SessionExpiredHandler = () => {
  Session.clear();
  if (typeof window !== 'undefined') {
    window.location.hash = '#/login';
  }
};

let handlingExpired = false;

/** 注册自定义 424 令牌过期处理器（接入根级声明式 AlertDialog） */
export function setSessionExpiredHandler(handler: SessionExpiredHandler): void {
  sessionExpiredHandler = handler;
}

function hasHeaderFlag(headers: Record<string, any> | undefined, key: string): boolean {
  if (!headers) return false;
  const lower = key.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower && v !== undefined && v !== null) {
      return true;
    }
  }
  return false;
}

function shouldSkipToken(headers: Record<string, any> | undefined): boolean {
  if (!headers) return false;
  return Boolean(headers.skipToken || headers.skiptoken);
}

export function createHttpClient(): AxiosInstance {
  const env = getRuntimeEnv();

  const instance: AxiosInstance = axios.create({
    baseURL: env.apiUrl,
    timeout: env.requestTimeout,
    paramsSerializer: {
      serialize: (params) => qs.stringify(params, { arrayFormat: 'repeat' }),
    },
  });

  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const runtimeEnv = getRuntimeEnv();
      const headers = (config.headers ?? {}) as Record<string, any>;

      // 1. Bearer Token 注入（skipToken 跳过）
      const token = Session.getToken();
      if (token && !shouldSkipToken(headers)) {
        config.headers.set(CommonHeaderEnum.AUTHORIZATION, `Bearer ${token}`);
      }

      // 2. 灰度发布版本头
      if (runtimeEnv.grayVersion) {
        config.headers.set(CommonHeaderEnum.VERSION, runtimeEnv.grayVersion);
      }

      // 3. 报文加密（携带 Enc-Flag 时跳过，与原 pig-ui 行为一致）
      const skipEnc = hasHeaderFlag(headers, CommonHeaderEnum.ENC_FLAG);
      if (config.data && !skipEnc) {
        config.data = wrapEncryption(config.data);
      }

      // 4. GET 参数加密沿用 Enc-Flag 跳过规则
      if (config.method?.toLowerCase() === 'get' && config.params && !skipEnc) {
        config.params = encryptRequestParams(config.params);
      }

      // 5. 单体/微服务 URL 适配
      config.url = adaptationUrl(config.url);

      return config;
    },
    (error) => Promise.reject(error)
  );

  instance.interceptors.response.use(
    (response: AxiosResponse<any>) => {
      const payload = response.data;
      if (payload && typeof payload === 'object') {
        if (payload.code === 1) {
          return Promise.reject(payload);
        }
        if (typeof payload.encryption === 'string') {
          return decrypt(payload.encryption);
        }
      }
      return payload;
    },
    async (error) => {
      const status = Number(error?.response?.status) || 200;
      const reqHeaders = (error?.config?.headers ?? {}) as Record<string, any>;

      if (status === 423) {
        return Promise.reject({ msg: '演示环境，仅供预览' });
      }

      if (status === 424 && !shouldSkipToken(reqHeaders) && !handlingExpired) {
        handlingExpired = true;
        try {
          await sessionExpiredHandler();
        } finally {
          handlingExpired = false;
        }
      }

      if (typeof error?.response?.data?.encryption === 'string') {
        error.response.data = decrypt(error.response.data.encryption);
      }

      return Promise.reject(error?.response?.data ?? error);
    }
  );

  return instance;
}

const request = createHttpClient();

export default request;
