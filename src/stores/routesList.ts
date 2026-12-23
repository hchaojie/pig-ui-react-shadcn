import { create } from 'zustand';
import { getAdminMenu } from '@/api/admin/menu';
import {
  filterVisibleMenuRoutes,
  formatTwoStageChildren,
  transformBackendRoutes,
} from '@/router/routeTransform';
import { useUserInfoStore } from '@/stores/userInfo';
import type { AppRouteRecord, RawBackendRoute } from '@/types/route';
import { Session } from '@/utils/storage';

export const DEFAULT_DYNAMIC_ROUTES: AppRouteRecord[] = [
  {
    id: 'home',
    name: 'router.home',
    path: '/home',
    meta: {
      title: 'router.home',
      isLink: '',
      isHide: false,
      isKeepAlive: true,
      isAffix: true,
      isIframe: false,
      icon: 'ele-HomeFilled',
    },
  },
  {
    id: 'personal',
    name: 'router.personal',
    path: '/personal',
    meta: {
      title: 'router.personal',
      isHide: true,
      isKeepAlive: false,
    },
  },
];

export const DEMO_BACKEND_MENUS: RawBackendRoute[] = [
  {
    id: '1000',
    name: 'router.adminSystem',
    path: '/admin',
    meta: { title: 'router.adminSystem', icon: 'ele-Setting', isHide: false },
    children: [
      {
        id: '1001',
        name: 'router.sysUser',
        path: '/admin/system/user/index',
        meta: { title: 'router.sysUser', icon: 'ele-User', isKeepAlive: true },
      },
      {
        id: '1002',
        name: 'router.sysMenu',
        path: '/admin/system/menu/index',
        meta: { title: 'router.sysMenu', icon: 'ele-Menu', isKeepAlive: true },
      },
      {
        id: '1003',
        name: 'router.sysRole',
        path: '/admin/system/role/index',
        meta: { title: 'router.sysRole', icon: 'ele-UserFilled', isKeepAlive: true },
      },
      {
        id: '1004',
        name: 'router.sysDept',
        path: '/admin/system/dept/index',
        meta: { title: 'router.sysDept', icon: 'ele-OfficeBuilding', isKeepAlive: true },
      },
      {
        id: '1005',
        name: 'router.sysDict',
        path: '/admin/dict/index',
        meta: { title: 'router.sysDict', icon: 'ele-Collection', isKeepAlive: true },
      },
      {
        id: '1006',
        name: 'router.sysLog',
        path: '/admin/log/index',
        meta: { title: 'router.sysLog', icon: 'ele-Document', isKeepAlive: false },
      },
    ],
  },
  {
    id: '2000',
    name: 'router.tools',
    path: '/tools',
    meta: { title: 'router.tools', icon: 'ele-Tools', isHide: false },
    children: [
      {
        id: '2001',
        name: 'router.jobManage',
        path: '/tools/job-manage/index',
        meta: { title: 'router.jobManage', icon: 'ele-Timer', isKeepAlive: true },
      },
      {
        id: '2002',
        name: 'router.message',
        path: '/tools/message/index',
        meta: { title: 'router.message', icon: 'ele-Message', isKeepAlive: true },
      },
    ],
  },
  {
    id: '3000',
    name: 'router.gen',
    path: '/gen',
    meta: { title: 'router.gen', icon: 'ele-Cpu', isHide: false },
    children: [
      {
        id: '3001',
        name: 'router.genDatasource',
        path: '/gen/datasource/index',
        meta: { title: 'router.genDatasource', icon: 'ele-Coin', isKeepAlive: true },
      },
      {
        id: '3002',
        name: 'router.genTable',
        path: '/gen/table/index',
        meta: { title: 'router.genTable', icon: 'ele-Grid', isKeepAlive: true },
      },
    ],
  },
];

interface RoutesListStore {
  routesList: AppRouteRecord[];
  flatRoutes: AppRouteRecord[];
  requestOldRoutes: RawBackendRoute[];
  isRoutesLoaded: boolean;
  columnsMenuHover: boolean;
  columnsNavHover: boolean;
  hoveredColumnPath: string | null;
  viewportWidth: number;
  setViewportWidth: (width: number) => void;
  setColumnsHover: (patch: {
    columnsMenuHover?: boolean;
    columnsNavHover?: boolean;
    hoveredColumnPath?: string | null;
  }) => void;
  clearColumnsHover: () => void;
  initBackEndControlRoutes: (availableViewPaths: string[]) => Promise<boolean>;
  loadDemoRoutes: (availableViewPaths: string[]) => void;
  resetRoutes: () => void;
}

export const useRoutesListStore = create<RoutesListStore>((set) => ({
  routesList: [],
  flatRoutes: [],
  requestOldRoutes: [],
  isRoutesLoaded: false,
  columnsMenuHover: false,
  columnsNavHover: false,
  hoveredColumnPath: null,
  viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1440,

  setViewportWidth: (width) => set({ viewportWidth: width }),

  setColumnsHover: (patch) => set((state) => ({ ...state, ...patch })),

  clearColumnsHover: () =>
    set({ columnsMenuHover: false, columnsNavHover: false, hoveredColumnPath: null }),

  initBackEndControlRoutes: async (availableViewPaths) => {
    const token = Session.getToken();
    if (!token) return false;

    if (token === 'demo-access-token') {
      useUserInfoStore.getState().setDemoUser();
      const transformed = transformBackendRoutes(DEMO_BACKEND_MENUS, availableViewPaths);
      const mergedTree = [...DEFAULT_DYNAMIC_ROUTES, ...transformed];
      const flatRoutes = formatTwoStageChildren(mergedTree);
      set({
        requestOldRoutes: DEMO_BACKEND_MENUS,
        routesList: filterVisibleMenuRoutes(mergedTree),
        flatRoutes,
        isRoutesLoaded: true,
      });
      return true;
    }

    await useUserInfoStore.getState().setUserInfos();
    const res = await getAdminMenu();
    const rawMenus = Array.isArray(res?.data) ? res.data : [];
    const transformed = transformBackendRoutes(rawMenus, availableViewPaths);
    const mergedTree = [...DEFAULT_DYNAMIC_ROUTES, ...transformed];
    const flatRoutes = formatTwoStageChildren(mergedTree);

    set({
      requestOldRoutes: JSON.parse(JSON.stringify(rawMenus)),
      routesList: filterVisibleMenuRoutes(mergedTree),
      flatRoutes,
      isRoutesLoaded: true,
    });
    return true;
  },

  loadDemoRoutes: (availableViewPaths) => {
    useUserInfoStore.getState().setDemoUser();
    const transformed = transformBackendRoutes(DEMO_BACKEND_MENUS, availableViewPaths);
    const mergedTree = [...DEFAULT_DYNAMIC_ROUTES, ...transformed];
    const flatRoutes = formatTwoStageChildren(mergedTree);
    set({
      requestOldRoutes: DEMO_BACKEND_MENUS,
      routesList: filterVisibleMenuRoutes(mergedTree),
      flatRoutes,
      isRoutesLoaded: true,
    });
  },

  resetRoutes: () =>
    set({
      routesList: [],
      flatRoutes: [],
      requestOldRoutes: [],
      isRoutesLoaded: false,
      columnsMenuHover: false,
      columnsNavHover: false,
      hoveredColumnPath: null,
    }),
}));
