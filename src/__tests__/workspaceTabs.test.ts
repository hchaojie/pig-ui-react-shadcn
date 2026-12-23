import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { setDiscardConfirmHandler, useWorkspaceTabsStore } from '@/stores/workspaceTabs';
import { ContextMenuAction, type AppRouteRecord } from '@/types/route';
import { Session } from '@/utils/storage';

const ROUTES: AppRouteRecord[] = [
  { id: 'home', name: 'home', path: '/home', meta: { title: '首页', isAffix: true, isKeepAlive: true } },
  { id: 'user', name: 'user', path: '/admin/system/user/index', meta: { title: '用户', isKeepAlive: true } },
  { id: 'role', name: 'role', path: '/admin/system/role/index', meta: { title: '角色', isKeepAlive: true } },
];

describe('WorkspaceTabs KeepAlive & draft protection', () => {
  beforeEach(() => {
    Session.clear();
    useThemeConfigStore.getState().resetThemeConfig();
    useWorkspaceTabsStore.getState().reset();
    setDiscardConfirmHandler(async () => true);
  });

  it('activates, reorders, and closes tabs while respecting affix and draft confirmation', async () => {
    const store = useWorkspaceTabsStore.getState();
    store.restore(ROUTES);
    store.activate('/admin/system/user/index', '/admin/system/user/index', ROUTES);
    store.activate('/admin/system/role/index', '/admin/system/role/index', ROUTES);

    expect(useWorkspaceTabsStore.getState().list.map((t) => t.path)).toEqual([
      '/home',
      '/admin/system/user/index',
      '/admin/system/role/index',
    ]);

    // Dirty draft blocks close when user cancels
    useWorkspaceTabsStore.getState().setDraft('/admin/system/user/index', true);
    setDiscardConfirmHandler(async () => false);
    const blocked = await useWorkspaceTabsStore
      .getState()
      .close('/admin/system/user/index', '/admin/system/user/index');
    expect(blocked).toBe(false);

    // Allowing discard closes the tab and navigates to adjacent tab
    const nav = vi.fn();
    setDiscardConfirmHandler(async () => true);
    const closed = await useWorkspaceTabsStore
      .getState()
      .close('/admin/system/user/index', '/admin/system/user/index', nav);
    expect(closed).toBe(true);
    expect(nav).toHaveBeenCalledWith('/admin/system/role/index');

    // Refresh increments KeepAlive key
    const prevKey = useWorkspaceTabsStore.getState().pages['/admin/system/role/index'].key;
    const roleTab = useWorkspaceTabsStore.getState().list.find((t) => t.path === '/admin/system/role/index')!;
    await useWorkspaceTabsStore
      .getState()
      .handleAction(ContextMenuAction.Refresh, roleTab, '/admin/system/role/index');
    expect(useWorkspaceTabsStore.getState().pages['/admin/system/role/index'].key).toBeGreaterThan(prevKey);
  });
});
