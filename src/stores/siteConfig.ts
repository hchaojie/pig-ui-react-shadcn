import { create } from 'zustand';

export enum CaptchaType {
  ClickWord = 'clickWord',
  BlockPuzzle = 'blockPuzzle',
  Math = 'math',
  None = 'none',
}

export enum PasswordRule {
  LetterNumber = 'letterNumber',
  LetterNumberSymbol = 'letterNumberSymbol',
  UpperLowerNumberSymbol = 'upperLowerNumberSymbol',
}

export interface SiteConfig {
  clarityId: string;
  captchaType: CaptchaType | string;
  passwordRule: PasswordRule | string;
  forceResetPwd: boolean;
  forceLogout: boolean;
  smsLoginEnable: boolean;
  socialLoginEnable: boolean;
  registerEnable: boolean;
  resetPassword: boolean;
  i18nEnable: boolean;
  darkModeEnable: boolean;
  antiDebugEnable: boolean;
  antiDebugKey: string;
  title: string;
  footer: string;
  privacyTip: string;
  logo: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  clarityId: '',
  captchaType: CaptchaType.ClickWord,
  passwordRule: PasswordRule.LetterNumber,
  forceResetPwd: false,
  forceLogout: false,
  smsLoginEnable: true,
  socialLoginEnable: true,
  registerEnable: true,
  resetPassword: true,
  i18nEnable: true,
  darkModeEnable: true,
  antiDebugEnable: false,
  antiDebugKey: 'pig',
  title: 'STELLAR ADMIN',
  footer: '',
  privacyTip: '',
  logo: '',
};

interface SiteConfigStore {
  siteConfig: SiteConfig;
  setSiteConfig: (config?: Partial<SiteConfig>) => void;
  resetSiteConfig: () => void;
}

export const useSiteConfigStore = create<SiteConfigStore>((set) => ({
  siteConfig: { ...DEFAULT_SITE_CONFIG },
  setSiteConfig: (config) =>
    set(() => {
      const rawTitle = config?.title?.trim();
      const resolvedTitle =
        !rawTitle || /^pig(\s+admin)?$/i.test(rawTitle) ? DEFAULT_SITE_CONFIG.title : rawTitle;
      return {
        siteConfig: {
          ...DEFAULT_SITE_CONFIG,
          ...config,
          title: resolvedTitle,
          passwordRule: config?.passwordRule || DEFAULT_SITE_CONFIG.passwordRule,
        },
      };
    }),
  resetSiteConfig: () => set({ siteConfig: { ...DEFAULT_SITE_CONFIG } }),
}));
