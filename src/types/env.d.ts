/// <reference types="vite/client" />

declare const __APP_NAME__: string;
declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  readonly VITE_PORT?: string;
  readonly VITE_PUBLIC_PATH?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_ADMIN_PROXY_PATH?: string;
  readonly VITE_IS_MICRO?: string;
  readonly VITE_PWD_ENC_TYPE?: string;
  readonly VITE_PWD_ENC_KEY?: string;
  readonly VITE_API_ENC_ENABLED?: string;
  readonly VITE_SM4_ENC_KEY?: string;
  readonly VITE_OAUTH2_PASSWORD_CLIENT?: string;
  readonly VITE_OAUTH2_MOBILE_CLIENT?: string;
  readonly VITE_OAUTH2_SOCIAL_CLIENT?: string;
  readonly VITE_WEBSOCKET_ENABLE?: string;
  readonly VITE_REQUEST_TIMEOUT?: string;
  readonly VITE_GRAY_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module 'sm-crypto' {
  export const sm4: {
    encrypt: (msg: string, key: string, options?: Record<string, unknown>) => string;
    decrypt: (encryptData: string, key: string, options?: Record<string, unknown>) => string;
  };
}
