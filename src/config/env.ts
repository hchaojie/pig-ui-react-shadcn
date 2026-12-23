export interface RuntimeEnv {
  isMicro: boolean;
  apiUrl: string;
  publicPath: string;
  pwdEncType: string;
  pwdEncKey: string;
  apiEncEnabled: boolean;
  sm4EncKey: string;
  oauth2PasswordClient: string;
  oauth2MobileClient: string;
  oauth2SocialClient: string;
  websocketEnable: boolean;
  requestTimeout: number;
  grayVersion: string;
}

let envOverrides: Partial<RuntimeEnv> = {};

export function getRuntimeEnv(): RuntimeEnv {
  const raw = import.meta.env;
  const sm4EncKey = raw.VITE_SM4_ENC_KEY ?? '';
  const defaults: RuntimeEnv = {
    isMicro: raw.VITE_IS_MICRO === undefined || raw.VITE_IS_MICRO === '' || raw.VITE_IS_MICRO === 'true',
    apiUrl: raw.VITE_API_URL || '/api',
    publicPath: raw.VITE_PUBLIC_PATH || '/',
    pwdEncType: (raw.VITE_PWD_ENC_TYPE || 'AES').toUpperCase(),
    pwdEncKey: raw.VITE_PWD_ENC_KEY || 'thanks,pig4cloud',
    apiEncEnabled: Boolean(sm4EncKey) || raw.VITE_API_ENC_ENABLED === 'true',
    sm4EncKey,
    oauth2PasswordClient: raw.VITE_OAUTH2_PASSWORD_CLIENT || 'pig:pig',
    oauth2MobileClient: raw.VITE_OAUTH2_MOBILE_CLIENT || 'app:app',
    oauth2SocialClient: raw.VITE_OAUTH2_SOCIAL_CLIENT || 'social:social',
    websocketEnable: raw.VITE_WEBSOCKET_ENABLE === 'true',
    requestTimeout: Number(raw.VITE_REQUEST_TIMEOUT) || 50000,
    grayVersion: raw.VITE_GRAY_VERSION || '',
  };
  return { ...defaults, ...envOverrides };
}

export function setRuntimeEnvOverrides(overrides: Partial<RuntimeEnv>): void {
  envOverrides = overrides;
}

export function resetRuntimeEnvOverrides(): void {
  envOverrides = {};
}
