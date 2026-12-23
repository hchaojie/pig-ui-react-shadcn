import type { ReactNode } from 'react';

export interface RouteMetaContract {
  title?: string;
  icon?: string;
  isLink?: string;
  isIframe?: boolean;
  isHide?: boolean;
  isKeepAlive?: boolean;
  isAuth?: boolean;
  isAffix?: boolean;
  roles?: string[];
  isDynamic?: boolean;
  isDynamicPath?: string;
}

export interface RawBackendRoute {
  id?: string | number;
  name?: string;
  path: string;
  componentPath?: string;
  redirect?: string;
  meta?: RouteMetaContract;
  children?: RawBackendRoute[];
}

export interface AppRouteRecord {
  id?: string | number;
  name: string;
  path: string;
  componentPath?: string;
  redirect?: string;
  meta: RouteMetaContract;
  children?: AppRouteRecord[];
  viewKey?: string;
  element?: ReactNode;
}

export interface WorkspaceTab {
  path: string;
  fullPath: string;
  name: string;
  meta: RouteMetaContract;
  query?: Record<string, string>;
  params?: Record<string, string>;
}

export enum ContextMenuAction {
  Refresh = 0,
  CloseCurrent = 1,
  CloseOthers = 2,
  CloseAll = 3,
  Fullscreen = 4,
  Favorite = 5,
}
