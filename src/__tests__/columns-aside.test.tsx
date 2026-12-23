import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ColumnsAside } from '@/layout/components/ColumnsAside';
import { useRoutesListStore } from '@/stores/routesList';
import { DEFAULT_THEME_CONFIG, useThemeConfigStore } from '@/stores/themeConfig';
import type { AppRouteRecord } from '@/types/route';

const MOCK_ROUTES: AppRouteRecord[] = [
  {
    path: '/home',
    name: 'Home',
    meta: { title: '首页', icon: 'ele-HomeFilled', isKeepAlive: true, isAffix: true },
  },
  {
    path: '/admin',
    name: 'Admin',
    meta: { title: '系统管理', icon: 'ele-Setting' },
    children: [
      {
        path: '/admin/user/index',
        name: 'User',
        meta: { title: '用户管理', icon: 'ele-User' },
      },
    ],
  },
];

describe('ColumnsAside', () => {
  beforeEach(() => {
    useRoutesListStore.setState({
      routesList: MOCK_ROUTES,
      flatRoutes: MOCK_ROUTES,
      hoveredColumnPath: '',
      columnsMenuHover: false,
    });
    useThemeConfigStore.setState({
      themeConfig: { ...DEFAULT_THEME_CONFIG, layout: 'columns' },
    });
  });

  it('renders icon-only top-level buttons on a light theme-adaptive rail with active highlight', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/admin/user/index']}>
        <TooltipProvider>
          <ColumnsAside />
        </TooltipProvider>
      </MemoryRouter>
    );

    const rail = container.querySelector('[data-slot="columns-primary-rail"]');
    expect(rail).toBeTruthy();
    expect(rail?.className).toContain('bg-sidebar');
    expect((rail as HTMLElement | null)?.style.backgroundColor).toBe('');

    const homeBtn = screen.getByRole('button', { name: '首页' });
    const adminBtn = screen.getByRole('button', { name: '系统管理' });

    // 一级分栏仅显示图标，不渲染文字标签
    expect(homeBtn.textContent?.trim()).toBe('');
    expect(adminBtn.textContent?.trim()).toBe('');

    // 选中菜单图标背景圆形高亮
    expect(adminBtn.getAttribute('data-active')).toBe('true');
    expect(adminBtn.className).toContain('bg-primary/15');
    expect(adminBtn.className).toContain('text-primary');
    expect(adminBtn.className).toContain('rounded-full');

    expect(homeBtn.getAttribute('data-active')).toBeNull();
  });
});
