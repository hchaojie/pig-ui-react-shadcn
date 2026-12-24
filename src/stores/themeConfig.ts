import { create } from 'zustand';
import { startThemeTransition, type ThemeTransitionOrigin } from '@/lib/theme-transition';
import { DEFAULT_THEME_PRESET, THEME_PRESETS, type ThemePresetId } from '@/theme/theme-config';
import {
  applyAccessibilityFilter,
  applyDarkMode,
  applyPrimaryColorTokens,
  applyThemePreset,
  getLightColor,
} from '@/utils/color';
import { Local, STORAGE_KEYS } from '@/utils/storage';

export type LayoutMode = 'defaults' | 'classic' | 'transverse' | 'columns';
export type TagsStyle =
  | 'tags-style-one'
  | 'tags-style-four'
  | 'tags-style-five'
  | 'tags-style-folder';
export type PageAnimation = 'slide-right' | 'slide-left' | 'opacitys';
export type ColumnsAsideStyle = 'columns-round' | 'columns-card';
export type ColumnsAsideLayout = 'columns-horizontal' | 'columns-vertical';
export type GlobalLocale = 'zh-cn' | 'en';
export type GlobalComponentSize = 'large' | 'default' | 'small';

export interface ThemeConfig {
  isDrawer: boolean;
  themePreset: ThemePresetId;
  useCustomPrimary: boolean;
  primary: string;
  isDark: boolean;
  topBar: string;
  topBarColor: string;
  isTopBarColorGradual: boolean;
  menuBar: string;
  menuBarColor: string;
  menuBarActiveColor: string;
  isMenuBarColorGradual: boolean;
  columnsMenuBar: string;
  columnsMenuBarColor: string;
  isColumnsMenuBarColorGradual: boolean;
  isColumnsMenuHoverPreload: boolean;
  isCollapse: boolean;
  isUniqueOpened: boolean;
  isFixedHeader: boolean;
  isClassicSplitMenu: boolean;
  isLockScreen: boolean;
  lockScreenTime: number;
  isShowLogo: boolean;
  isBreadcrumb: boolean;
  isTagsview: boolean;
  isBreadcrumbIcon: boolean;
  isTagsviewIcon: boolean;
  isCacheTagsView: boolean;
  isSortableTagsView: boolean;
  isShareTagsView: boolean;
  isFooter: boolean;
  isGrayscale: boolean;
  isInvert: boolean;
  isWartermark: boolean;
  wartermarkText: string;
  quickLinkNum: number;
  tagsStyle: TagsStyle;
  animation: PageAnimation;
  columnsAsideStyle: ColumnsAsideStyle;
  columnsAsideLayout: ColumnsAsideLayout;
  layout: LayoutMode;
  isRequestRoutes: boolean;
  globalI18n: GlobalLocale;
  globalComponentSize: GlobalComponentSize;
  globalTitle: string;
  footerAuthor: string;
}

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  isDrawer: false,
  themePreset: DEFAULT_THEME_PRESET,
  useCustomPrimary: false,
  primary: '#2E5CF6',
  isDark: false,
  topBar: '#2E5CF6',
  topBarColor: '#FFFFFF',
  isTopBarColorGradual: false,
  menuBar: '#FFFFFF',
  menuBarColor: '#475569',
  menuBarActiveColor: '#eff6ff',
  isMenuBarColorGradual: false,
  columnsMenuBar: '#f4f6f8',
  columnsMenuBarColor: '#475569',
  isColumnsMenuBarColorGradual: false,
  isColumnsMenuHoverPreload: false,
  isCollapse: false,
  isUniqueOpened: true,
  isFixedHeader: false,
  isClassicSplitMenu: true,
  isLockScreen: false,
  lockScreenTime: 30,
  isShowLogo: true,
  isBreadcrumb: true,
  isTagsview: true,
  isBreadcrumbIcon: false,
  isTagsviewIcon: false,
  isCacheTagsView: true,
  isSortableTagsView: true,
  isShareTagsView: false,
  isFooter: false,
  isGrayscale: false,
  isInvert: false,
  isWartermark: true,
  wartermarkText: 'Stellar',
  quickLinkNum: 12,
  tagsStyle: 'tags-style-five',
  animation: 'slide-right',
  columnsAsideStyle: 'columns-round',
  columnsAsideLayout: 'columns-vertical',
  layout: 'classic',
  isRequestRoutes: true,
  globalI18n: 'zh-cn',
  globalComponentSize: 'default',
  globalTitle: 'STELLAR ADMIN',
  footerAuthor: '',
};

export function syncThemeConfigToDom(config: ThemeConfig): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement.style;

  applyThemePreset(config.themePreset);
  applyPrimaryColorTokens(config.primary, config.useCustomPrimary && !config.isDark);
  root.setProperty('--next-bg-topBar', config.topBar);
  root.setProperty('--next-bg-topBarColor', config.topBarColor);
  root.setProperty('--next-bg-menuBar', config.menuBar);
  root.setProperty('--next-bg-menuBar-light-1', getLightColor(config.menuBar, 0.05));
  root.setProperty('--next-bg-menuBarColor', config.menuBarColor);
  root.setProperty('--next-bg-menuBarActiveColor', config.menuBarActiveColor);
  root.setProperty('--next-bg-columnsMenuBar', config.columnsMenuBar);
  root.setProperty('--next-bg-columnsMenuBarColor', config.columnsMenuBarColor);

  applyDarkMode(config.isDark);
  applyAccessibilityFilter(config.isGrayscale, config.isInvert);
}

function loadInitialThemeConfig(): ThemeConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_THEME_CONFIG };
  const cached = Local.get<Partial<ThemeConfig>>(STORAGE_KEYS.THEME_CONFIG);
  return { ...DEFAULT_THEME_CONFIG, ...(cached ?? {}) };
}

interface ThemeConfigStore {
  themeConfig: ThemeConfig;
  setThemeConfig: (patch: Partial<ThemeConfig>) => void;
  setThemePreset: (preset: ThemePresetId, origin?: ThemeTransitionOrigin) => void;
  toggleDarkMode: (origin?: ThemeTransitionOrigin) => void;
  resetThemeConfig: () => void;
  hydrateDomFromStorage: () => void;
}

export const useThemeConfigStore = create<ThemeConfigStore>((set, get) => ({
  themeConfig: loadInitialThemeConfig(),
  setThemeConfig: (patch) => {
    const next: ThemeConfig = { ...get().themeConfig, ...patch };
    if (patch.primary !== undefined && patch.useCustomPrimary === undefined) {
      next.useCustomPrimary = true;
    }
    if (patch.isGrayscale) next.isInvert = false;
    if (patch.isInvert) next.isGrayscale = false;
    if (patch.layout === 'transverse') next.isCollapse = false;

    set({ themeConfig: next });
    syncThemeConfigToDom(next);

    if (typeof window !== 'undefined') {
      Local.set(STORAGE_KEYS.THEME_CONFIG, next);
      Local.set(STORAGE_KEYS.THEME_CONFIG_STYLE, document.documentElement.style.cssText);
    }
  },
  setThemePreset: (preset, origin) => {
    const meta = THEME_PRESETS.find((item) => item.id === preset);
    const apply = () => {
      get().setThemeConfig({
        themePreset: preset,
        useCustomPrimary: false,
        primary: meta?.swatchLight ?? DEFAULT_THEME_CONFIG.primary,
        topBar: meta?.topBarDefault ?? DEFAULT_THEME_CONFIG.topBar,
      });
    };
    startThemeTransition(apply, origin);
  },
  toggleDarkMode: (origin) => {
    const nextDark = !get().themeConfig.isDark;
    startThemeTransition(() => {
      get().setThemeConfig({ isDark: nextDark });
    }, origin);
  },
  resetThemeConfig: () => {
    const next = { ...DEFAULT_THEME_CONFIG };
    set({ themeConfig: next });
    syncThemeConfigToDom(next);
    if (typeof window !== 'undefined') {
      Local.remove(STORAGE_KEYS.THEME_CONFIG);
      Local.remove(STORAGE_KEYS.THEME_CONFIG_STYLE);
    }
  },
  hydrateDomFromStorage: () => {
    const cachedStyle = typeof window !== 'undefined' ? Local.get<string>(STORAGE_KEYS.THEME_CONFIG_STYLE) : null;
    if (cachedStyle && typeof document !== 'undefined') {
      document.documentElement.style.cssText = cachedStyle;
    }
    syncThemeConfigToDom(get().themeConfig);
  },
}));
