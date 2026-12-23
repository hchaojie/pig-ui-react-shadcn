import { queryOptions } from '@tanstack/react-query';
import request from '@/utils/request';
import { Session } from '@/utils/storage';

export interface DeptNode {
  id: string;
  parentId: string;
  name: string;
  sortOrder: number;
  createTime?: string;
  children?: DeptNode[];
}

export const DEMO_DEPT_TREE: DeptNode[] = [
  {
    id: '1',
    parentId: '0',
    name: '研发中心',
    sortOrder: 1,
    createTime: '2026-01-01',
    children: [
      { id: '2', parentId: '1', name: '平台架构组', sortOrder: 1, createTime: '2026-01-02' },
      { id: '3', parentId: '1', name: '运维安全组', sortOrder: 2, createTime: '2026-01-03' },
    ],
  },
  {
    id: '4',
    parentId: '0',
    name: '产品设计部',
    sortOrder: 2,
    createTime: '2026-01-05',
  },
];

export function fetchDeptTree(params?: Record<string, any>) {
  return request({ url: '/admin/dept/tree', method: 'get', params });
}

export function addDeptObj(data: Partial<DeptNode>) {
  return request({ url: '/admin/dept', method: 'post', data });
}

export function putDeptObj(data: Partial<DeptNode>) {
  return request({ url: '/admin/dept', method: 'put', data });
}

export function delDeptObj(id: string) {
  return request({ url: `/admin/dept/${id}`, method: 'delete' });
}

export const deptQueries = {
  tree: () =>
    queryOptions({
      queryKey: ['dept', 'tree'] as const,
      queryFn: async (): Promise<DeptNode[]> => {
        if (Session.getToken() === 'demo-access-token') return DEMO_DEPT_TREE;
        try {
          const res: any = await fetchDeptTree();
          return Array.isArray(res?.data) ? res.data : DEMO_DEPT_TREE;
        } catch {
          return DEMO_DEPT_TREE;
        }
      },
    }),
};
