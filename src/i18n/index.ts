import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { fetchRemoteI18nInfo, type RemoteI18nPayload } from '@/api/admin/i18n';
import enLocal from '@/i18n/locales/en';
import zhCnLocal from '@/i18n/locales/zh-cn';
import { useSiteConfigStore } from '@/stores/siteConfig';
import { useThemeConfigStore, type GlobalLocale } from '@/stores/themeConfig';
import { Local, STORAGE_KEYS } from '@/utils/storage';

export const SUPPORTED_LOCALES: readonly GlobalLocale[] = ['zh-cn', 'en'];

const i18n = i18next.createInstance();

function mergeObjects(items: unknown[]): Record<string, any> {
  return Object.assign({}, ...items.filter((v): v is Record<string, any> => Boolean(v && typeof v === 'object')));
}

function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') return [value];
  return [];
}

export function mergeRemoteMessages(messageLocal: Record<string, Record<string, any>>): void {
  for (const locale of SUPPORTED_LOCALES) {
    if (messageLocal[locale]) {
      i18n.addResourceBundle(locale, 'translation', messageLocal[locale], true, true);
    }
  }
}

export function loadRemoteMessagesFromCache(): boolean {
  if (typeof window === 'undefined') return false;
  const cached = Local.get<Record<string, Record<string, any>>>(STORAGE_KEYS.I18N_REMOTE_MESSAGES);
  if (!cached) return false;
  mergeRemoteMessages(cached);
  return true;
}

const initialLocale = useThemeConfigStore.getState().themeConfig.globalI18n || 'zh-cn';

void i18n.use(initReactI18next).init({
  lng: initialLocale,
  fallbackLng: 'zh-cn',
  lowerCaseLng: true,
  initImmediate: false,
  interpolation: {
    escapeValue: false,
  },
  resources: {
    'zh-cn': { translation: zhCnLocal },
    en: { translation: enLocal },
  },
});

loadRemoteMessagesFromCache();

let inFlightTask: Promise<boolean> | null = null;
let remoteLoaded = false;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatRemoteI18nPayload(data: RemoteI18nPayload): Record<string, Record<string, any>> {
  if (data.site) {
    useSiteConfigStore.getState().setSiteConfig(data.site);
  }

  const i18nData = data.i18n || data;
  const formatted: Record<string, Record<string, any>> = {};

  for (const locale of SUPPORTED_LOCALES) {
    if (i18nData[locale]) {
      formatted[locale] = { name: locale, ...mergeObjects(toArray(i18nData[locale])) };
    }
  }

  const hasContent = SUPPORTED_LOCALES.some((locale) => Object.keys(formatted[locale] || {}).length > 1);
  if (!hasContent) {
    throw new Error('Empty remote i18n payload');
  }

  return formatted;
}

export async function ensureRemoteI18nLoaded(
  options: { force?: boolean; retry?: number; fetcher?: () => Promise<{ data: RemoteI18nPayload }> } = {}
): Promise<boolean> {
  if (!options.force && remoteLoaded) return true;
  if (!options.force && inFlightTask) return inFlightTask;

  const retry = Math.max(0, options.retry ?? 1);
  const fetcher = options.fetcher ?? fetchRemoteI18nInfo;

  const run = async (): Promise<boolean> => {
    loadRemoteMessagesFromCache();
    for (let attempt = 0; attempt <= retry; attempt++) {
      try {
        const { data } = await fetcher();
        const formatted = formatRemoteI18nPayload(data);
        Local.set(STORAGE_KEYS.I18N_REMOTE_MESSAGES, formatted);
        mergeRemoteMessages(formatted);
        await i18n.changeLanguage(useThemeConfigStore.getState().themeConfig.globalI18n);
        remoteLoaded = true;
        return true;
      } catch {
        if (attempt < retry) {
          await sleep(200 * (attempt + 1));
        }
      }
    }
    return false;
  };

  inFlightTask = run().finally(() => {
    inFlightTask = null;
  });

  return inFlightTask;
}

export function resetRemoteI18nStateForTest(): void {
  inFlightTask = null;
  remoteLoaded = false;
}

export default i18n;
