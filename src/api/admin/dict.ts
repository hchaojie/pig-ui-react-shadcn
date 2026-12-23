import request from '@/utils/request';

export interface DictRecord {
  id: string;
  dictKey: string;
  description: string;
  remarks?: string;
  systemFlag?: string;
  createTime?: string;
}

export interface DictItemRecord {
  id: string;
  dictId: string;
  dictKey: string;
  label: string;
  value: string;
  sortOrder: number;
  remarks?: string;
}

export function fetchDictList(params?: Record<string, any>): Promise<{ data: DictRecord[] }> {
  return request({
    url: '/admin/dict/list',
    method: 'get',
    params,
  });
}

export function fetchDictItemsByType(type: string): Promise<{ data: any[] }> {
  return request({
    url: `/admin/dict/type/${type}`,
    method: 'get',
  });
}

export function fetchDictItemPage(params?: Record<string, any>): Promise<{ data: { records: DictItemRecord[]; total: number } }> {
  return request({
    url: '/admin/dict/item/page',
    method: 'get',
    params,
  });
}

export function addDictObj(data: Partial<DictRecord>) {
  return request({ url: '/admin/dict', method: 'post', data });
}

export function putDictObj(data: Partial<DictRecord>) {
  return request({ url: '/admin/dict', method: 'put', data });
}

export function delDictObj(id: string) {
  return request({ url: `/admin/dict/${id}`, method: 'delete' });
}

export function addDictItemObj(data: Partial<DictItemRecord>) {
  return request({ url: '/admin/dict/item', method: 'post', data });
}

export function delDictItemObj(id: string) {
  return request({ url: `/admin/dict/item/${id}`, method: 'delete' });
}

export function fetchPublicParam(key: string): Promise<{ data: string }> {
  return request({
    url: `/admin/param/publicValue/${key}`,
    method: 'get',
  });
}
