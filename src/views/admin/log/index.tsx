import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, Eye, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_LOGS, type LogRecord } from '@/api/admin/log';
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
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDataTable } from '@/hooks/useDataTable';
import { useDict } from '@/hooks/useDict';
import { exportRowsToCsv } from '@/hooks/useTable';

export default function LogManagementPage() {
  const logTypeDict = useDict('log_type');
  const [logs, setLogs] = useState<LogRecord[]>(DEMO_LOGS);
  const [detailLog, setDetailLog] = useState<LogRecord | null>(null);

  const columns = useMemo<ColumnDef<LogRecord>[]>(
    () => [
      {
        accessorKey: 'title',
        header: '日志标题',
        meta: { label: '日志标题', placeholder: '搜索操作标题...', variant: 'text' },
      },
      {
        accessorKey: 'logType',
        header: '类型',
        filterFn: (row, id, value: string[]) => !value?.length || value.includes(String(row.getValue(id))),
        meta: {
          label: '日志类型',
          variant: 'multiSelect',
          options: logTypeDict.map((d) => ({ label: d.label, value: d.value })),
        },
        cell: ({ row }) => <DictTag type="log_type" value={row.original.logType} />,
      },
      {
        accessorKey: 'method',
        header: '请求方式',
        cell: ({ row }) => <Badge variant="outline">{row.original.method}</Badge>,
      },
      {
        accessorKey: 'requestUri',
        header: '请求路径',
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.requestUri}</span>,
      },
      {
        accessorKey: 'time',
        header: '耗时(ms)',
        cell: ({ row }) => `${row.original.time} ms`,
      },
      { accessorKey: 'createBy', header: '操作人' },
      { accessorKey: 'createTime', header: '操作时间' },
      {
        id: 'actions',
        header: '操作',
        enableHiding: false,
        enableColumnFilter: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="xs" onClick={() => setDetailLog(row.original)}>
              <Eye className="size-3.5" />
              详情
            </Button>
            <AuthGuard value="sys_log_del">
              <DelWrap
                description="确认删除此条审计日志吗？"
                onConfirm={() => {
                  setLogs((prev) => prev.filter((l) => l.id !== row.original.id));
                  toast.success('日志已删除');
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
        ),
      },
    ],
    [logTypeDict]
  );

  const { table } = useDataTable({ data: logs, columns, getRowId: (r) => r.id });

  return (
    <PageContainer pageTitle="日志管理" pageDescription="系统操作审计日志与异常追踪">
      <DataTable
        table={table}
        toolbarActions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              exportRowsToCsv(
                'pig-logs.csv',
                [
                  { key: 'title', label: '日志标题' },
                  { key: 'method', label: '请求方式' },
                  { key: 'requestUri', label: '路径' },
                  { key: 'createBy', label: '操作人' },
                  { key: 'createTime', label: '操作时间' },
                ],
                logs
              );
              toast.success('已导出审计日志');
            }}
          >
            <Download className="size-3.5" />
            导出
          </Button>
        }
      />

      <Dialog open={Boolean(detailLog)} onOpenChange={(open) => !open && setDetailLog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>日志详情 — {detailLog?.title}</DialogTitle>
          </DialogHeader>
          {detailLog && (
            <div className="space-y-2 text-xs">
              <div>
                <strong>请求接口：</strong>
                <span className="font-mono">
                  {detailLog.method} {detailLog.requestUri}
                </span>
              </div>
              <div>
                <strong>来源 IP：</strong>
                {detailLog.remoteAddr}
              </div>
              <div>
                <strong>耗时：</strong>
                {detailLog.time} ms
              </div>
              {detailLog.exception && (
                <pre className="overflow-x-auto rounded-lg bg-destructive/10 p-3 font-mono text-destructive">
                  {detailLog.exception}
                </pre>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
