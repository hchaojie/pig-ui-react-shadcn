export type ThemePresetId = 'pig' | 'vercel' | 'supabase' | 'claude';

export interface ThemePresetMeta {
  id: ThemePresetId;
  name: string;
  labelZh: string;
  description: string;
  swatchLight: string;
  swatchDark: string;
  topBarDefault: string;
}

export const THEME_PRESETS: readonly ThemePresetMeta[] = [
  {
    id: 'pig',
    name: 'Pig Slate',
    labelZh: 'Pig 经典蓝',
    description: '对齐原版 pig-ui Slate 浅色与 Twitter Dim 暗色体系',
    swatchLight: '#2E5CF6',
    swatchDark: '#1d9bf0',
    topBarDefault: '#2E5CF6',
  },
  {
    id: 'vercel',
    name: 'Vercel Minimal',
    labelZh: 'Vercel 极简黑',
    description: '高对比中性灰与黑白极简设计语言',
    swatchLight: '#171717',
    swatchDark: '#fafafa',
    topBarDefault: '#171717',
  },
  {
    id: 'supabase',
    name: 'Supabase Emerald',
    labelZh: 'Supabase 翡翠绿',
    description: '冷灰画布搭配高辨识度翡翠绿主色',
    swatchLight: '#10b981',
    swatchDark: '#34d399',
    topBarDefault: '#0f766e',
  },
  {
    id: 'claude',
    name: 'Claude Warm',
    labelZh: 'Claude 暖陶土',
    description: '柔和暖羊皮纸底色与陶土橙点缀',
    swatchLight: '#c96442',
    swatchDark: '#d97757',
    topBarDefault: '#9a4a30',
  },
] as const;

export const DEFAULT_THEME_PRESET: ThemePresetId = 'pig';
