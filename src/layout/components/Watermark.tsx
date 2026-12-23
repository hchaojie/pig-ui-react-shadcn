import { useMemo } from 'react';
import { useThemeConfigStore } from '@/stores/themeConfig';

export function Watermark() {
  const isWartermark = useThemeConfigStore((s) => s.themeConfig.isWartermark);
  const wartermarkText = useThemeConfigStore((s) => s.themeConfig.wartermarkText);
  const isDark = useThemeConfigStore((s) => s.themeConfig.isDark);

  const backgroundImage = useMemo(() => {
    if (!isWartermark || !wartermarkText) return '';
    const fill = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140"><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fill}" font-size="14" font-family="sans-serif" transform="rotate(-22 110 70)">${wartermarkText.replace(/[<>&"']/g, '')}</text></svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  }, [isWartermark, wartermarkText, isDark]);

  if (!isWartermark || !wartermarkText) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
      style={{ backgroundImage }}
    />
  );
}
