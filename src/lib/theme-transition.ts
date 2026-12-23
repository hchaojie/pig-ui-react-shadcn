export interface ThemeTransitionOrigin {
  clientX: number;
  clientY: number;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => { finished: Promise<void> };
};

/**
 * 利用浏览器 View Transitions API 从触发坐标执行圆形扩散换肤动画；
 * 若浏览器不支持或用户偏好减少动效，则直接同步应用主题变更。
 */
export function startThemeTransition(apply: () => void, origin?: ThemeTransitionOrigin): void {
  if (typeof document === 'undefined') {
    apply();
    return;
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const doc = document as ViewTransitionDocument;

  if (!doc.startViewTransition || prefersReducedMotion) {
    apply();
    return;
  }

  const root = document.documentElement;
  if (origin) {
    root.style.setProperty('--theme-transition-x', `${origin.clientX}px`);
    root.style.setProperty('--theme-transition-y', `${origin.clientY}px`);
  } else {
    root.style.setProperty('--theme-transition-x', '50%');
    root.style.setProperty('--theme-transition-y', '50%');
  }

  doc.startViewTransition(apply);
}
