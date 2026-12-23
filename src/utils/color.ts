import type { ThemePresetId } from '@/theme/theme-config';

const HEX_COLOR_PATTERN = /^#?([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (cleaned.length === 3) {
    return cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return cleaned;
}

export function hexToRgb(hex: string): [number, number, number] {
  if (!HEX_COLOR_PATTERN.test(hex)) {
    return [46, 92, 246];
  }
  const normalized = normalizeHex(hex);
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return [r, g, b];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** 颜色变浅（向 #ffffff 混合，level 取值 0~1） */
export function getLightColor(hex: string, level: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + (255 - r) * level, g + (255 - g) * level, b + (255 - b) * level);
}

/** 颜色加深（向 #000000 混合，level 取值 0~1） */
export function getDarkColor(hex: string, level: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * (1 - level), g * (1 - level), b * (1 - level));
}

/**
 * 同步写入 Pig UI（--next-color-primary*）色阶；
 * 当启用自定义主色时，同时覆盖 Tailwind v4 / shadcn 的 --primary 与 --ring 变量。
 */
export function applyPrimaryColorTokens(primary: string, overrideShadcnPrimary = false): void {
  if (typeof document === 'undefined' || !HEX_COLOR_PATTERN.test(primary)) return;
  const root = document.documentElement.style;

  root.setProperty('--next-color-primary', primary);
  root.setProperty('--next-color-primary-dark-2', getDarkColor(primary, 0.1));
  for (let i = 1; i <= 9; i++) {
    root.setProperty(`--next-color-primary-light-${i}`, getLightColor(primary, i / 10));
  }

  if (overrideShadcnPrimary) {
    root.setProperty('--primary', primary);
    root.setProperty('--ring', primary);
    root.setProperty('--sidebar-accent', `color-mix(in oklch, ${primary} 14%, transparent)`);
    root.setProperty('--sidebar-accent-foreground', primary);
  } else {
    root.removeProperty('--primary');
    root.removeProperty('--ring');
    root.removeProperty('--sidebar-accent');
    root.removeProperty('--sidebar-accent-foreground');
  }
}

export function applyThemePreset(preset: ThemePresetId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme-preset', preset);
}

export function applyDarkMode(isDark: boolean): void {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  if (isDark) {
    html.setAttribute('data-theme', 'dark');
    html.classList.add('dark');
  } else {
    html.setAttribute('data-theme', 'light');
    html.classList.remove('dark');
  }
}

export function applyAccessibilityFilter(isGrayscale: boolean, isInvert: boolean): void {
  if (typeof document === 'undefined') return;
  if (isGrayscale) {
    document.body.style.filter = 'grayscale(1)';
  } else if (isInvert) {
    document.body.style.filter = 'invert(80%)';
  } else {
    document.body.style.filter = '';
  }
}
