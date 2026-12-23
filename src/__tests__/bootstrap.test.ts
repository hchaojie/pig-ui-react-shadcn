import { beforeEach, describe, expect, it, vi } from 'vitest';
import i18n, { ensureRemoteI18nLoaded, resetRemoteI18nStateForTest } from '@/i18n';
import { useSiteConfigStore } from '@/stores/siteConfig';
import { Local, STORAGE_KEYS } from '@/utils/storage';

describe('Remote /admin/system/config bootstrap hydration', () => {
  beforeEach(() => {
    Local.clear();
    resetRemoteI18nStateForTest();
    useSiteConfigStore.getState().resetSiteConfig();
  });

  it('hydrates remote i18n messages and siteConfig together and caches locally', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      data: {
        site: { title: 'PIG SHADCN ENTERPRISE', captchaType: 'blockPuzzle', smsLoginEnable: false },
        i18n: {
          'zh-cn': [{ custom: { greeting: '欢迎使用 Pig shadcn' } }],
          en: [{ custom: { greeting: 'Welcome Pig shadcn' } }],
        },
      },
    });

    const ok = await ensureRemoteI18nLoaded({ force: true, retry: 0, fetcher });
    expect(ok).toBe(true);
    expect(useSiteConfigStore.getState().siteConfig.title).toBe('PIG SHADCN ENTERPRISE');
    expect(useSiteConfigStore.getState().siteConfig.captchaType).toBe('blockPuzzle');
    expect(useSiteConfigStore.getState().siteConfig.smsLoginEnable).toBe(false);
    expect(i18n.t('custom.greeting', { lng: 'zh-cn' })).toBe('欢迎使用 Pig shadcn');
    expect(Local.get(STORAGE_KEYS.I18N_REMOTE_MESSAGES)).toBeTruthy();
  });
});
