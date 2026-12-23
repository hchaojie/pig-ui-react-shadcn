import Cookies from 'js-cookie';

export const STORAGE_KEYS = {
  TOKEN: 'token',
  REFRESH_TOKEN: 'refresh_token',
  DEPT_ID: 'deptId',
  BASIC_AUTH: 'basicAuth',
  THEME_CONFIG: 'themeConfig',
  THEME_CONFIG_STYLE: 'themeConfigStyle',
  TAGS_VIEW_LIST: 'tagsViewList',
  TAGS_VIEW_FULLSCREEN: 'isTagsViewCurrenFull',
  OLD_LAYOUT: 'oldLayout',
  I18N_REMOTE_MESSAGES: 'i18nRemoteMessages:',
} as const;

const APP_PREFIX = `${typeof __APP_NAME__ !== 'undefined' ? __APP_NAME__ : 'pig-ui-react-shadcn'}${
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'
}:`;

export const Cookie = {
  set(key: string, val: string, options?: Cookies.CookieAttributes): void {
    Cookies.set(key, val, options);
  },
  get(key: string): string | undefined {
    return Cookies.get(key);
  },
  remove(key: string, options?: Cookies.CookieAttributes): void {
    Cookies.remove(key, options);
  },
};

function isCookieBackedSessionKey(key: string): boolean {
  return key === STORAGE_KEYS.TOKEN || key === STORAGE_KEYS.REFRESH_TOKEN || key === STORAGE_KEYS.DEPT_ID;
}

export function withStoragePrefix(key: string): string {
  if (key.startsWith(APP_PREFIX)) return key;
  return `${APP_PREFIX}${key}`;
}

function parseJsonValue<T = any>(raw: string | null): T | null {
  if (!raw || raw === 'undefined' || raw === 'null') return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export const Local = {
  setKey(key: string): string {
    return withStoragePrefix(key);
  },
  set<T>(key: string, val: T): void {
    if (val === undefined || val === null) return;
    window.localStorage.setItem(Local.setKey(key), JSON.stringify(val));
  },
  get<T = any>(key: string): T | null {
    return parseJsonValue<T>(window.localStorage.getItem(Local.setKey(key)));
  },
  remove(key: string): void {
    window.localStorage.removeItem(Local.setKey(key));
  },
  clear(): void {
    window.localStorage.clear();
  },
};

export const Session = {
  setKey(key: string): string {
    return withStoragePrefix(key);
  },
  set<T>(key: string, val: T): void {
    if (val === undefined || val === null) return;
    if (isCookieBackedSessionKey(key)) {
      Cookie.set(key, String(val));
    }
    window.sessionStorage.setItem(Session.setKey(key), JSON.stringify(val));
  },
  get<T = any>(key: string): T | null {
    if (isCookieBackedSessionKey(key)) {
      const cookieVal = Cookie.get(key);
      if (cookieVal !== undefined && cookieVal !== '') {
        return cookieVal as unknown as T;
      }
      return parseJsonValue<T>(window.sessionStorage.getItem(Session.setKey(key)));
    }
    return parseJsonValue<T>(window.sessionStorage.getItem(Session.setKey(key)));
  },
  remove(key: string): void {
    if (isCookieBackedSessionKey(key)) {
      Cookie.remove(key);
    }
    window.sessionStorage.removeItem(Session.setKey(key));
  },
  clear(): void {
    Cookie.remove(STORAGE_KEYS.TOKEN);
    Cookie.remove(STORAGE_KEYS.REFRESH_TOKEN);
    Cookie.remove(STORAGE_KEYS.DEPT_ID);
    window.sessionStorage.clear();
  },
  getToken(): string {
    return Session.get<string>(STORAGE_KEYS.TOKEN) || '';
  },
  getDeptId(): string {
    return Local.get<string>(STORAGE_KEYS.DEPT_ID) || Session.get<string>(STORAGE_KEYS.DEPT_ID) || '';
  },
};
