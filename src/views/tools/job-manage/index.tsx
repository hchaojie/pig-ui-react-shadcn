import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Pause, Play, Plus, Trash2, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_JOBS, type JobRecord } from '@/api/daemon/job';
import { AuthGuard } from '@/components/business/AuthGuard';
import { DelWrap } from '@/components/business/DelWrap';
import { DictTag } from '@/components/business/DictTag';
import { DataTable } from '@/components/data-table/data-table';
import { PageContainer } from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDataTable } from '@/hooks/useDataTable';
import { useDict } from '@/hooks/useDict';

export default function JobManagePage() {
  const statusDict = useDict('job_status');
  const [jobs, setJobs] = useState<JobRecord[]>(DEMO_JOBS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [jobName, setJobName] = useState('');
  const [jobGroup, setJobGroup] = useState('SYSTEM');
  const [cronExpression, setCronExpression] = useState('0 0/10 * * * ?');
  const [className, setClassName] = useState('com.pig4cloud.pig.daemon.job.CustomJob');

  const columns = useMemo<ColumnDef<JobRecord>[]>(
    () => [
      {
        accessorKey: 'jobName',
        header: '任务名称',
        meta: { label: '任务名称', placeholder: '搜索任务名称...', variant: 'text' },
      },
      {
        accessorKey: 'jobGroup',
        header: '分组',
        cell: ({ row }) => <Badge variant="secondary">{row.original.jobGroup}</Badge>,
      },
      {
        accessorKey: 'cronExpression',
        header: 'Cron 表达式',
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.cronExpression}</span>,
      },
      {
        accessorKey: 'jobStatus',
        header: '状态',
        filterFn: (row, id, value: string[]) => !value?.length || value.includes(String(row.getValue(id))),
        meta: {
          label: '运行状态',
          variant: 'multiSelect',
          options: statusDict.map((d) => ({ label: d.label, value: d.value })),
        },
        cell: ({ row }) => <DictTag type="job_status" value={row.original.jobStatus} />,
      },
      {
        id: 'actions',
        header: '操作',
        enableHiding: false,
        enableColumnFilter: false,
        cell: ({ row }) => {
          const isRunning = row.original.jobStatus === '2';
          return (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  setJobs((prev) =>
                    prev.map((j) =>
                      j.jobId === row.original.jobId
                        ? { ...j, jobStatus: isRunning ? '3' : '2' }
                        : j
                    )
                  );
                  toast.success(isRunning ? '任务已暂停' : '任务已启动');
                }}
              >
                {isRunning ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                {isRunning ? '暂停' : '启动'}
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => toast.success(`已触发执行一次：${row.original.jobName}`)}
              >
                <Zap className="size-3.5" />
                执行一次
              </Button>
              <AuthGuard value="job_sys_job_del">
                <DelWrap
                  description={`确认删除定时任务「${row.original.jobName}」吗？`}
                  onConfirm={() => {
                    setJobs((prev) => prev.filter((j) => j.jobId !== row.original.jobId));
                    toast.success('任务已删除');
                  }}
                >
                  {(openConfirm) => (
                    <Button variant="ghost" size="xs" className="text-destructive" onClick={openConfirm}>
                      <Trash2 className="size-3.5" />
                    </Button>
                  )}
                </DelWrap>
              </AuthGuard>
            </div>
          );
        },
      },
    ],
    [statusDict]
  );

  const { table } = useDataTable({ data: jobs, columns, getRowId: (r) => r.jobId });

  const handleCreate = () => {
    if (!jobName.trim() || !cronExpression.trim()) {
      toast.error('请填写任务名称与 Cron 表达式');
      return;
    }
    setJobs((prev) => [
      {
        jobId: String(Date.now()),
        jobName,
        jobGroup,
        cronExpression,
        className,
        jobStatus: '1',
      },
      ...prev,
    ]);
    setDialogOpen(false);
    setJobName('');
    toast.success('定时任务已创建');
  };

  return (
    <PageContainer pageTitle="定时任务管理" pageDescription="Quartz / XXL-Job 任务调度启停与手动触发">
      <DataTable
        table={table}
        toolbarActions={
          <AuthGuard value="job_sys_job_add">
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus className="size-3.5" />
              新建任务
            </Button>
          </AuthGuard>
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新建定时任务</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>任务名称</Label>
              <Input value={jobName} onChange={(e) => setJobName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>任务分组</Label>
                <Input value={jobGroup} onChange={(e) => setJobGroup(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Cron 表达式</Label>
                <Input value={cronExpression} onChange={(e) => setCronExpression(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>执行类全限定名</Label>
              <Input value={className} onChange={(e) => setClassName(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleCreate}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
