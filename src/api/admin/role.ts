import request from '@/utils/request';

export interface RoleRecord {
  roleId: string;
  roleName: string;
  roleCode: string;
  roleDesc: string;
  createTime: string;
  menuIds?: string[];
}

export const DEMO_ROLES: RoleRecord[] = [
  {
    roleId: '1',
    roleName: '超级管理员',
    roleCode: 'ROLE_ADMIN',
    roleDesc: '拥有系统全部管理权限',
    createTime: '2026-01-01 09:00:00',
    menuIds: ['1000', '1001', '1002', '1003', '3000'],
  },
  {
    roleId: '2',
    roleName: '研发工程师',
    roleCode: 'ROLE_DEV',
    roleDesc: '代码生成与研发运维权限',
    createTime: '2026-02-14 11:30:00',
    menuIds: ['3000', '3001', '3002'],
  },
  {
    roleId: '3',
    roleName: '安全审计员',
    roleCode: 'ROLE_AUDIT',
    roleDesc: '系统日志审计只读权限',
    createTime: '2026-03-08 16:45:00',
    menuIds: ['1000', '1006'],
  },
];

export function fetchRolePage(params?: Record<string, any>) {
  return request({ url: '/admin/role/page', method: 'get', params });
}

export function addRoleObj(data: Partial<RoleRecord>) {
  return request({ url: '/admin/role', method: 'post', data });
}

export function putRoleObj(data: Partial<RoleRecord>) {
  return request({ url: '/admin/role', method: 'put', data });
}

export function delRoleObjs(ids: string[]) {
  return request({ url: '/admin/role', method: 'delete', data: ids });
}

export function updateRoleMenus(roleId: string, menuIds: string[]) {
  return request({
    url: '/admin/role/menu',
    method: 'put',
    data: { roleId, menuIds: menuIds.join(',') },
  });
}
