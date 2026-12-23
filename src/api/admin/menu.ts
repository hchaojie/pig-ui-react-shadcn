import request from '@/utils/request';
import type { RawBackendRoute } from '@/types/route';

export interface MenuSortPayload {
  parentId: string | number;
  menuIds: Array<string | number>;
}

export function getAdminMenu(params?: Record<string, any>): Promise<{ data: RawBackendRoute[] }> {
  return request({
    url: '/admin/menu',
    method: 'get',
    params,
  });
}

export function fetchMenuTree(params?: Record<string, any>): Promise<{ data: any[] }> {
  return request({
    url: '/admin/menu/tree',
    method: 'get',
    params,
  });
}

export function getMenuObj(params: Record<string, any>): Promise<{ data: any }> {
  return request({
    url: '/admin/menu/details',
    method: 'get',
    params,
  });
}

export function addMenuObj(data: Record<string, any>) {
  return request({
    url: '/admin/menu',
    method: 'post',
    data,
  });
}

export function putMenuObj(data: Record<string, any>) {
  return request({
    url: '/admin/menu',
    method: 'put',
    data,
  });
}

export function delMenuObj(id: string | number) {
  return request({
    url: `/admin/menu/${id}`,
    method: 'delete',
  });
}

export function sortMenu(data: MenuSortPayload) {
  return request({
    url: '/admin/menu/sort',
    method: 'put',
    data,
  });
}
