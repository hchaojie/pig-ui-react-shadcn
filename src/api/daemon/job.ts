import request from '@/utils/request';

export interface JobRecord {
  jobId: string;
  jobName: string;
  jobGroup: string;
  cronExpression: string;
  jobStatus: '1' | '2' | '3';
  className: string;
  remark?: string;
}

export const DEMO_JOBS: JobRecord[] = [
  {
    jobId: 'j-1',
    jobName: '每日审计日志归档',
    jobGroup: 'SYSTEM',
    cronExpression: '0 0 2 * * ?',
    jobStatus: '2',
    className: 'com.pig4cloud.pig.daemon.job.AuditArchiveJob',
    remark: '凌晨 2 点自动归档 30 天前的操作日志',
  },
  {
    jobId: 'j-2',
    jobName: '过期令牌定时清理',
    jobGroup: 'AUTH',
    cronExpression: '0 */30 * * * ?',
    jobStatus: '2',
    className: 'com.pig4cloud.pig.daemon.job.TokenCleanJob',
    remark: '每 30 分钟清理 Redis 过期 OAuth2 令牌',
  },
  {
    jobId: 'j-3',
    jobName: '报表统计汇总任务',
    jobGroup: 'REPORT',
    cronExpression: '0 0 6 * * ?',
    jobStatus: '3',
    className: 'com.pig4cloud.pig.daemon.job.ReportSummaryJob',
    remark: '已暂停，待升级新版统计口径',
  },
];

export function fetchJobPage(params?: Record<string, any>) {
  return request({ url: '/job/sys-job/page', method: 'get', params });
}

export function startJob(id: string) {
  return request({ url: `/job/sys-job/start-job/${id}`, method: 'post' });
}

export function pauseJob(id: string) {
  return request({ url: `/job/sys-job/shutdown-job/${id}`, method: 'post' });
}

export function runJobOnce(id: string) {
  return request({ url: `/job/sys-job/run-job/${id}`, method: 'post' });
}
