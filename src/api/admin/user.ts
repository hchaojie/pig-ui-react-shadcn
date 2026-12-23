import { mutationOptions, queryOptions } from '@tanstack/react-query';
import request from '@/utils/request';
import { Session } from '@/utils/storage';

export interface UserRecord {
  userId: string;
  username: string;
  name?: string;
  phone: string;
  email?: string;
  deptId: string;
  deptName: string;
  roleNames: string[];
  lockFlag: '0' | '9';
  createTime: string;
}

export const DEMO_USERS: UserRecord[] = [
  {
    userId: '1',
    username: 'admin',
    name: '超级管理员',
    phone: '13800138000',
    email: 'admin@pig4cloud.com',
    deptId: '1',
    deptName: '研发中心',
    roleNames: ['超级管理员'],
    lockFlag: '0',
    createTime: '2026-01-01 09:00:00',
  },
  {
    userId: '2',
    username: 'zhangsan',
    name: '张三',
    phone: '13800138001',
    email: 'zhangsan@pig4cloud.com',
    deptId: '2',
    deptName: '平台架构组',
    roleNames: ['研发工程师'],
    lockFlag: '0',
    createTime: '2026-03-12 14:20:00',
  },
  {
    userId: '3',
    username: 'lisi',
    name: '李四',
    phone: '13800138002',
    email: 'lisi@pig4cloud.com',
    deptId: '3',
    deptName: '运维安全组',
    roleNames: ['安全审计员'],
    lockFlag: '9',
    createTime: '2026-05-18 10:15:00',
  },
];

export function fetchUserPage(params?: Record<string, any>) {
  return request({ url: '/admin/user/page', method: 'get', params });
}

export function addUserObj(data: Partial<UserRecord>) {
  return request({ url: '/admin/user', method: 'post', data });
}

export function putUserObj(data: Partial<UserRecord>) {
  return request({ url: '/admin/user', method: 'put', data });
}

export function delUserObjs(ids: string[]) {
  return request({ url: '/admin/user', method: 'delete', data: ids });
}

/** TanStack Query v5 queryOptions / mutationOptions 工厂模式 */
export const userQueries = {
  all: () => ['users'] as const,
  list: (deptId?: string) =>
    queryOptions({
      queryKey: [...userQueries.all(), 'list', deptId ?? 'all'] as const,
      queryFn: async (): Promise<UserRecord[]> => {
        if (Session.getToken() === 'demo-access-token') {
          return deptId ? DEMO_USERS.filter((u) => u.deptId === deptId) : DEMO_USERS;
        }
        try {
          const res: any = await fetchUserPage({ current: 1, size: 100, deptId });
          const records = res?.data?.records;
          if (Array.isArray(records)) {
            return records.map((r: any) => ({
              userId: String(r.userId ?? r.id),
              username: r.username ?? '',
              name: r.name ?? r.nickname ?? r.username,
              phone: r.phone ?? '',
              email: r.email ?? '',
              deptId: String(r.deptId ?? ''),
              deptName: r.deptName ?? '未分配',
              roleNames: Array.isArray(r.roleList)
                ? r.roleList.map((role: any) => role.roleName)
                : ['普通用户'],
              lockFlag: String(r.lockFlag ?? '0') === '9' ? '9' : '0',
              createTime: r.createTime ?? '',
            }));
          }
          return DEMO_USERS;
        } catch {
          return deptId ? DEMO_USERS.filter((u) => u.deptId === deptId) : DEMO_USERS;
        }
      },
    }),
};

export const userMutations = {
  save: () =>
    mutationOptions({
      mutationFn: async (payload: Partial<UserRecord> & { isEdit?: boolean }) => {
        if (Session.getToken() === 'demo-access-token') return payload;
        return payload.isEdit ? putUserObj(payload) : addUserObj(payload);
      },
    }),
  remove: () =>
    mutationOptions({
      mutationFn: async (ids: string[]) => {
        if (Session.getToken() === 'demo-access-token') return ids;
        return delUserObjs(ids);
      },
    }),
};
