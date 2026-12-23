import request from '@/utils/request';

export interface LogRecord {
  id: string;
  logType: '0' | '9';
  title: string;
  remoteAddr: string;
  requestUri: string;
  method: string;
  time: number;
  createBy: string;
  createTime: string;
  exception?: string;
}

export const DEMO_LOGS: LogRecord[] = [
  {
    id: 'l-1',
    logType: '0',
    title: '新增用户',
    remoteAddr: '127.0.0.1',
    requestUri: '/admin/user',
    method: 'POST',
    time: 42,
    createBy: 'admin',
    createTime: '2026-12-23 09:12:30',
  },
  {
    id: 'l-2',
    logType: '0',
    title: '更新角色菜单权限',
    remoteAddr: '10.0.1.24',
    requestUri: '/admin/role/menu',
    method: 'PUT',
    time: 68,
    createBy: 'admin',
    createTime: '2026-12-23 09:20:15',
  },
  {
    id: 'l-3',
    logType: '9',
    title: '删除演示数据被拦截',
    remoteAddr: '192.168.1.88',
    requestUri: '/admin/dict/1',
    method: 'DELETE',
    time: 12,
    createBy: 'guest',
    createTime: '2026-12-23 09:45:02',
    exception: 'HTTP 423: 演示环境，仅供预览',
  },
];

export function fetchLogPage(params?: Record<string, any>) {
  return request({ url: '/admin/log/page', method: 'get', params });
}

export function delLogObjs(ids: string[]) {
  return request({ url: '/admin/log', method: 'delete', data: ids });
}
