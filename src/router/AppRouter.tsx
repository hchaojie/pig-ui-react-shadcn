import { Suspense, lazy, useEffect, useMemo, useState, type ComponentType } from 'react';
import { HashRouter, Navigate, useLocation, useNavigate, useRoutes, type RouteObject } from 'react-router';
import { Loader2 } from 'lucide-react';
import NProgress from 'nprogress';
import Layout from '@/layout';
import ExternalLinkView from '@/layout/components/ExternalLinkView';
import IframeView from '@/layout/components/IframeView';
import i18n from '@/i18n';
import { handleAccessTokenFromUrl } from '@/router/routeTransform';
import { useRoutesListStore } from '@/stores/routesList';
import { useSiteConfigStore } from '@/stores/siteConfig';
import type { AppRouteRecord } from '@/types/route';
import { Session } from '@/utils/storage';
import Error401 from '@/views/error/401';
import Error404 from '@/views/error/404';
import HomePage from '@/views/home';
import LoginPage from '@/views/login';
import AuthRedirect from '@/views/login/components/AuthRedirect';
import PersonalPage from '@/views/personal';

NProgress.configure({ showSpinner: false });

const viewModules = import.meta.glob<{ default: ComponentType<any> }>([
  '../views/admin/**/index.{tsx,jsx}',
  '../views/tools/**/index.{tsx,jsx}',
  '../views/gen/**/index.{tsx,jsx}',
]);
const availableViewPaths = Object.keys(viewModules);
const lazyCache = new Map<string, ComponentType<any>>();

function getLazyView(viewKey: string): ComponentType<any> {
  if (!lazyCache.has(viewKey)) {
    lazyCache.set(viewKey, lazy(viewModules[viewKey]));
  }
  return lazyCache.get(viewKey)!;
}

function renderDynamicElement(route: AppRouteRecord) {
  if (route.path === '/home') return <HomePage />;
  if (route.path === '/personal') return <PersonalPage />;

  if (route.viewKey === '__IFRAME__') {
    return <IframeView src={route.meta.isLink || ''} />;
  }
  if (route.viewKey === '__EXTERNAL_LINK__') {
    return <ExternalLinkView url={route.meta.isLink || ''} />;
  }
  if (route.viewKey && viewModules[route.viewKey]) {
    const LazyComp = getLazyView(route.viewKey);
    return (
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            <Loader2 className="size-6 animate-spin" />
          </div>
        }
      >
        <LazyComp />
      </Suspense>
    );
  }
  return <Error404 />;
}

const PUBLIC_PATHS = new Set(['/login', '/authredirect']);

function AuthRouteGuard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { flatRoutes, isRoutesLoaded, initBackEndControlRoutes } = useRoutesListStore();
  const siteTitle = useSiteConfigStore((s) => s.siteConfig.title);
  const [initializing, setInitializing] = useState(false);

  // 1. 优先提取 URL 中的 access_token / refresh_token
  useEffect(() => {
    const cleanedUrl = handleAccessTokenFromUrl(location.pathname, location.search);
    if (cleanedUrl) {
      navigate(cleanedUrl, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  const token = Session.getToken();
  const isPublic = PUBLIC_PATHS.has(location.pathname);

  // 2. 动态路由初始化
  useEffect(() => {
    NProgress.start();
    if (isPublic) {
      NProgress.done();
      return;
    }

    if (!token) {
      Session.clear();
      NProgress.done();
      return;
    }

    if (!isRoutesLoaded && !initializing) {
      setInitializing(true);
      void initBackEndControlRoutes(availableViewPaths)
        .catch(() => {
          Session.clear();
          navigate('/login', { replace: true });
        })
        .finally(() => {
          setInitializing(false);
          NProgress.done();
        });
      return;
    }

    NProgress.done();
  }, [isPublic, token, isRoutesLoaded, initializing, initBackEndControlRoutes, navigate]);

  // 3. 动态标题
  useEffect(() => {
    const matched = flatRoutes.find((r) => r.path === location.pathname);
    const pageTitle = matched ? i18n.t(matched.meta.title || matched.name) : '';
    document.title = pageTitle ? `${pageTitle} - ${siteTitle}` : siteTitle;
  }, [location.pathname, flatRoutes, siteTitle]);

  // 4. 二级扁平路由表（已登录态 401/404 落在 Layout 内部）
  const routeObjects = useMemo<RouteObject[]>(() => {
    const dynamicChildren: RouteObject[] = flatRoutes.map((route) => ({
      path: route.path.replace(/^\//, ''),
      element: renderDynamicElement(route),
    }));

    return [
      { path: '/login', element: <LoginPage /> },
      { path: '/authredirect', element: <AuthRedirect /> },
      {
        path: '/',
        element: <Layout />,
        children: [
          { index: true, element: <Navigate to="/home" replace /> },
          ...dynamicChildren,
          { path: '401', element: <Error401 /> },
          { path: '*', element: <Error404 /> },
        ],
      },
      { path: '*', element: <Error404 /> },
    ];
  }, [flatRoutes]);

  const element = useRoutes(routeObjects);

  // 渲染期同步鉴权守卫（杜绝未登录闪屏）
  if (!isPublic && !token) {
    const params = JSON.stringify(
      Object.fromEntries(new URLSearchParams(location.search).entries())
    );
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname)}&params=${encodeURIComponent(params)}`}
        replace
      />
    );
  }

  if (isPublic && token && location.pathname === '/login') {
    return <Navigate to="/home" replace />;
  }

  if (!isPublic && (!isRoutesLoaded || initializing)) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-muted-foreground">
        <Loader2 className="size-7 animate-spin" />
      </div>
    );
  }

  return element;
}

export default function AppRouter() {
  return (
    <HashRouter>
      <AuthRouteGuard />
    </HashRouter>
  );
}
