import { beforeEach, describe, expect, it, vi } from 'vitest';
import { startThemeTransition } from '@/lib/theme-transition';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { Local } from '@/utils/storage';

describe('Theme presets, dark mode, custom primary and View Transitions', () => {
  beforeEach(() => {
    Local.clear();
    useThemeConfigStore.getState().resetThemeConfig();
  });

  it('switches between OKLCH theme presets and toggles dark mode cleanly', () => {
    useThemeConfigStore.getState().setThemePreset('vercel');
    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('vercel');
    expect(useThemeConfigStore.getState().themeConfig.useCustomPrimary).toBe(false);

    useThemeConfigStore.getState().toggleDarkMode({ clientX: 120, clientY: 40 });
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('applies custom primary hex tokens in light mode and falls back when View Transitions is unavailable', () => {
    useThemeConfigStore.getState().setThemeConfig({ primary: '#10b981', isDark: false });
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('#10b981');
    expect(document.documentElement.style.getPropertyValue('--next-color-primary')).toBe('#10b981');

    const apply = vi.fn();
    startThemeTransition(apply, { clientX: 10, clientY: 20 });
    expect(apply).toHaveBeenCalledTimes(1);
  });
});
