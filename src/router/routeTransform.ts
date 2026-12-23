import { getDefaultMenuIcon } from '@/lib/icons';
import type { AppRouteRecord, RawBackendRoute } from '@/types/route';
import { Session, STORAGE_KEYS } from '@/utils/storage';

export function filterEmptyPathRoutes<T extends { path?: string; children?: T[] }>(routes: T[]): T[] {
  return routes
    .filter((route) => Boolean(route?.path))
    .map((route) => {
      if (route.children?.length) {
        return { ...route, children: filterEmptyPathRoutes(route.children) };
      }
      return { ...route };
    });
}

export function filterVisibleMenuRoutes(routes: AppRouteRecord[]): AppRouteRecord[] {
  return routes
    .filter((item) => !item.meta?.isHide)
    .map((item) => ({
      ...item,
      children: item.children ? filterVisibleMenuRoutes(item.children) : undefined,
    }));
}

export function matchViewPath(availableViewPaths: string[], component: string): string | undefined {
  const normalized = component.startsWith('/') ? component : `/${component}`;
  const exactMatches = availableViewPaths.filter((key) => {
    const cleaned = key.replace(/^(\.\.\/views|\/src\/views)/, '').replace(/\.(tsx|jsx)$/, '');
    return cleaned === normalized || cleaned === `${normalized}/index`;
  });

  if (exactMatches.length === 1) return exactMatches[0];
  return undefined;
}

export function transformBackendRoutes(
  routes: RawBackendRoute[] | undefined,
  availableViewPaths: string[]
): AppRouteRecord[] {
  if (!routes || routes.length === 0) return [];

  return filterEmptyPathRoutes(routes).map((item) => {
    const meta = { ...(item.meta ?? {}) };
    let path = item.path;
    let viewKey: string | undefined;

    if (!meta.icon || meta.icon.trim() === '' || meta.icon.trim() === '#') {
      meta.icon = getDefaultMenuIcon(path, meta.title || item.name);
    }

    if (path.startsWith('http://') || path.startsWith('https://')) {
      const originUrl = path;
      meta.isLink = meta.isLink || originUrl;
      viewKey = meta.isIframe ? '__IFRAME__' : '__EXTERNAL_LINK__';
      path = `/iframes/${window.btoa(originUrl)}`;
    } else {
      const lookupPath = item.componentPath || path;
      viewKey = matchViewPath(availableViewPaths, lookupPath);
    }

    const children = item.children?.length
      ? transformBackendRoutes(item.children, availableViewPaths)
      : undefined;

    return {
      id: item.id,
      name: String(item.id ?? item.name ?? path),
      path,
      componentPath: item.componentPath,
      redirect: children?.length ? children[0].path : item.redirect,
      meta,
      children,
      viewKey,
    };
  });
}

export function formatFlatteningRoutes(routes: AppRouteRecord[]): AppRouteRecord[] {
  const result: AppRouteRecord[] = [];
  const walk = (nodes: AppRouteRecord[]) => {
    for (const node of nodes) {
      result.push(node);
      if (node.children?.length) {
        walk(node.children);
      }
    }
  };
  walk(routes);
  return result;
}

export function formatTwoStageChildren(routes: AppRouteRecord[]): AppRouteRecord[] {
  const flat = formatFlatteningRoutes(routes);
  return flat
    .filter((v) => v.path && v.path !== '/')
    .map((v) => {
      const meta = { ...v.meta };
      if (v.path.includes('/:')) {
        meta.isDynamic = true;
        meta.isDynamicPath = v.path;
      }
      return {
        ...v,
        meta,
        children: undefined,
      };
    });
}

export function findTopLevelParent(
  routes: AppRouteRecord[],
  targetPath: string
): AppRouteRecord | undefined {
  for (const item of routes) {
    if (item.path === targetPath) return item;
    if (item.children?.length && findTopLevelParent(item.children, targetPath)) {
      return item;
    }
  }
  return undefined;
}

export function buildBreadcrumbTrail(routes: AppRouteRecord[], targetPath: string): AppRouteRecord[] {
  for (const item of routes) {
    if (item.path === targetPath) {
      return [item];
    }
    if (item.children?.length) {
      const childTrail = buildBreadcrumbTrail(item.children, targetPath);
      if (childTrail.length > 0) {
        return [item, ...childTrail];
      }
    }
  }
  return [];
}

export function handleAccessTokenFromUrl(pathname: string, search: string): string | null {
  if (!search) return null;
  const params = new URLSearchParams(search);
  const accessToken = params.get('access_token');
  if (!accessToken) return null;

  Session.clear();
  Session.set(STORAGE_KEYS.TOKEN, accessToken);

  const refreshToken = params.get('refresh_token');
  if (refreshToken) {
    Session.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }

  params.delete('access_token');
  params.delete('refresh_token');

  const remaining = params.toString();
  return remaining ? `${pathname}?${remaining}` : pathname;
}
