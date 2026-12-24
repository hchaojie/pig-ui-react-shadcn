import '@/i18n';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { SettingsSheet } from '@/layout/components/SettingsSheet';
import { TagsView } from '@/layout/components/TagsView';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useWorkspaceTabsStore } from '@/stores/workspaceTabs';
import type { AppRouteRecord } from '@/types/route';
import { Local, Session } from '@/utils/storage';

const ROUTES: AppRouteRecord[] = [
  {
    id: 'home',
    name: 'home',
    path: '/home',
    meta: { title: '灵感探索', icon: 'ele-HomeFilled', isAffix: true, isKeepAlive: true },
  },
  {
    id: 'apps',
    name: 'apps',
    path: '/apps',
    meta: { title: '应用开发', icon: 'ele-Box', isKeepAlive: true },
  },
  {
    id: 'settings',
    name: 'settings',
    path: '/settings',
    meta: { title: '系统设置', icon: 'ele-Setting', isKeepAlive: true },
  },
];

describe('TagsView folder tab style', () => {
  beforeEach(() => {
    Local.clear();
    Session.clear();
    useThemeConfigStore.getState().resetThemeConfig();
    useWorkspaceTabsStore.getState().reset();
    const store = useWorkspaceTabsStore.getState();
    store.restore(ROUTES);
    store.activate('/apps', '/apps', ROUTES);
    store.activate('/settings', '/settings', ROUTES);
  });

  it('renders curved folder tab shells, continuous baseline, and proper z-index layering', () => {
    useThemeConfigStore.getState().setThemeConfig({ tagsStyle: 'tags-style-folder' });

    const { container } = render(
      <MemoryRouter initialEntries={['/home']}>
        <TagsView />
      </MemoryRouter>
    );

    const tagsView = container.querySelector('[data-slot="tags-view"]');
    expect(tagsView).toHaveClass('tags-style-folder');
    expect(tagsView).toHaveClass('h-11');

    const track = container.querySelector('[data-slot="folder-tabs-track"]');
    expect(track).toBeInTheDocument();
    expect(track).not.toHaveClass('px-3');
    expect(track).not.toHaveClass('pl-3');

    const baseline = container.querySelector('[data-slot="folder-tabs-baseline"]');
    expect(baseline).toBeInTheDocument();
    expect(baseline).toHaveClass('bg-border');

    const shells = container.querySelectorAll('[data-slot="folder-tab-shell"]');
    expect(shells).toHaveLength(3);
    expect(container.querySelectorAll('linearGradient stop[stop-color="currentColor"]').length).toBeGreaterThan(0);

    const tabItems = container.querySelectorAll<HTMLElement>('.folder-tab-item');
    expect(tabItems).toHaveLength(3);
    expect(tabItems[0]).toHaveClass('tag-item-active');
    expect(tabItems[0]).toHaveClass('h-9');
    expect(tabItems[0].style.zIndex).toBe('700');
    expect(tabItems[1].style.zIndex).toBe('499');
    expect(tabItems[2].style.zIndex).toBe('498');
    expect(tabItems[1]).toHaveClass('-ml-7');
    expect(tabItems[2]).toHaveClass('-ml-7');
  });

  it('elevates a middle active tab and keeps non-folder styles intact', () => {
    useThemeConfigStore.getState().setThemeConfig({ tagsStyle: 'tags-style-folder' });

    const { container, rerender } = render(
      <MemoryRouter initialEntries={['/apps']}>
        <TagsView />
      </MemoryRouter>
    );

    const tabItems = container.querySelectorAll<HTMLElement>('.folder-tab-item');
    expect(tabItems[1]).toHaveClass('tag-item-active');
    expect(tabItems[1].style.zIndex).toBe('700');
    expect(tabItems[0].style.zIndex).toBe('500');
    expect(tabItems[2].style.zIndex).toBe('498');

    act(() => {
      useThemeConfigStore.getState().setThemeConfig({ tagsStyle: 'tags-style-five' });
    });
    rerender(
      <MemoryRouter initialEntries={['/apps']}>
        <TagsView />
      </MemoryRouter>
    );
    expect(container.querySelector('[data-slot="folder-tab-shell"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="tags-view"]')).toHaveClass('tags-style-five');
  });

  it('allows switching to tags-style-folder from SettingsSheet', () => {
    useThemeConfigStore.getState().setThemeConfig({ isDrawer: true });

    render(<SettingsSheet />);

    const folderBtn = screen.getByRole('button', { name: /风格 6 \(文件夹\)/ });
    fireEvent.click(folderBtn);

    expect(useThemeConfigStore.getState().themeConfig.tagsStyle).toBe('tags-style-folder');
  });
});
