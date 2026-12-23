import request from '@/utils/request';

export interface DatasourceRecord {
  id: string;
  name: string;
  dsType: 'mysql' | 'pg' | 'oracle';
  url: string;
  username: string;
  createTime: string;
}

export interface GenTableRecord {
  id: string;
  tableName: string;
  tableComment: string;
  dsName: string;
  packageName: string;
  author: string;
  createTime: string;
}

export const DEMO_DATASOURCES: DatasourceRecord[] = [
  {
    id: 'ds-1',
    name: 'pig_master',
    dsType: 'mysql',
    url: 'jdbc:mysql://127.0.0.1:3306/pig',
    username: 'root',
    createTime: '2026-01-10 10:00:00',
  },
  {
    id: 'ds-2',
    name: 'pig_analytics',
    dsType: 'pg',
    url: 'jdbc:postgresql://127.0.0.1:5432/pig_bi',
    username: 'postgres',
    createTime: '2026-02-20 14:30:00',
  },
];

export const DEMO_GEN_TABLES: GenTableRecord[] = [
  {
    id: 't-1',
    tableName: 'sys_user',
    tableComment: '系统用户表',
    dsName: 'pig_master',
    packageName: 'com.pig4cloud.pig.admin',
    author: 'pig4cloud',
    createTime: '2026-04-01 09:00:00',
  },
  {
    id: 't-2',
    tableName: 'sys_dict_item',
    tableComment: '数据字典明细表',
    dsName: 'pig_master',
    packageName: 'com.pig4cloud.pig.admin',
    author: 'pig4cloud',
    createTime: '2026-04-05 11:20:00',
  },
];

export function fetchDatasourcePage(params?: Record<string, any>) {
  return request({ url: '/gen/dsconf/page', method: 'get', params });
}

export function fetchGenTablePage(params?: Record<string, any>) {
  return request({ url: '/gen/table/page', method: 'get', params });
}
