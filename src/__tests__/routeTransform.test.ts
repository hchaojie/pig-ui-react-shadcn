import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildBreadcrumbTrail,
  findTopLevelParent,
  formatTwoStageChildren,
  handleAccessTokenFromUrl,
  transformBackendRoutes,
} from '@/router/routeTransform';
import { Session } from '@/utils/storage';

describe('Dynamic route transformation and URL token extraction', () => {
  beforeEach(() => {
    Session.clear();
  });

  it('transforms http(s) links to /iframes/<base64> and flattens nested menus to 2 stages', () => {
    const transformed = transformBackendRoutes(
      [
        {
          id: 1,
          path: '/admin',
          meta: { title: '系统管理' },
          children: [
            { id: 2, path: '/admin/system/user/index', meta: { title: '用户管理' } },
            { id: 3, path: 'https://pig4cloud.com', meta: { title: '官网', isIframe: true } },
            { id: 4, path: '/admin/detail/:id', meta: { title: '详情' } },
          ],
        },
      ],
      ['../views/admin/system/user/index.tsx']
    );

    const flat = formatTwoStageChildren(transformed);
    expect(flat.find((r) => r.path === '/admin/system/user/index')?.viewKey).toBe(
      '../views/admin/system/user/index.tsx'
    );
    expect(flat.find((r) => r.viewKey === '__IFRAME__')?.path).toBe(
      `/iframes/${window.btoa('https://pig4cloud.com')}`
    );
    expect(flat.find((r) => r.path === '/admin/detail/:id')?.meta.isDynamic).toBe(true);

    expect(findTopLevelParent(transformed, '/admin/system/user/index')?.path).toBe('/admin');
    expect(buildBreadcrumbTrail(transformed, '/admin/system/user/index').map((r) => r.path)).toEqual([
      '/admin',
      '/admin/system/user/index',
    ]);
  });

  it('extracts access_token & refresh_token from URL query and strips them cleanly', () => {
    const nextUrl = handleAccessTokenFromUrl('/home', '?access_token=t1&refresh_token=r1&tab=2');
    expect(nextUrl).toBe('/home?tab=2');
    expect(Session.getToken()).toBe('t1');
  });
});
