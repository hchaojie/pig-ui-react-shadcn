import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Database, PlugZap, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_DATASOURCES, type DatasourceRecord } from '@/api/gen';
import { AuthGuard } from '@/components/business/AuthGuard';
import { DelWrap } from '@/components/business/DelWrap';
import { DictTag } from '@/components/business/DictTag';
import { DataTable } from '@/components/data-table/data-table';
import { PageContainer } from '@/components/layout/page-container';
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

export default function DatasourcePage() {
  const dsTypeDict = useDict('ds_type');
  const [list, setList] = useState<DatasourceRecord[]>(DEMO_DATASOURCES);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('jdbc:mysql://127.0.0.1:3306/pig');
  const [username, setUsername] = useState('root');

  const columns = useMemo<ColumnDef<DatasourceRecord>[]>(
    () => [
      {
        accessorKey: 'name',
        header: '数据源名称',
        meta: { label: '数据源名称', placeholder: '搜索数据源...', variant: 'text' },
        cell: ({ row }) => (
          <div className="flex items-center gap-2 font-medium">
            <Database className="size-4 text-primary" />
            {row.original.name}
          </div>
        ),
      },
      {
        accessorKey: 'dsType',
        header: '数据库类型',
        filterFn: (row, id, value: string[]) => !value?.length || value.includes(String(row.getValue(id))),
        meta: {
          label: '数据库类型',
          variant: 'multiSelect',
          options: dsTypeDict.map((d) => ({ label: d.label, value: d.value })),
        },
        cell: ({ row }) => <DictTag type="ds_type" value={row.original.dsType} />,
      },
      {
        accessorKey: 'url',
        header: 'JDBC 连接串',
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.url}</span>,
      },
      { accessorKey: 'username', header: '用户名' },
      { accessorKey: 'createTime', header: '创建时间' },
      {
        id: 'actions',
        header: '操作',
        enableHiding: false,
        enableColumnFilter: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="xs"
              onClick={() => toast.success(`数据源「${row.original.name}」连通性测试通过`)}
            >
              <PlugZap className="size-3.5" />
              测试连接
            </Button>
            <AuthGuard value="gen_datasource_del">
              <DelWrap
                description={`确认删除数据源「${row.original.name}」吗？`}
                onConfirm={() => {
                  setList((prev) => prev.filter((item) => item.id !== row.original.id));
                  toast.success('数据源已删除');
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
    [dsTypeDict]
  );

  const { table } = useDataTable({ data: list, columns, getRowId: (r) => r.id });

  const handleCreate = () => {
    if (!name.trim() || !url.trim()) {
      toast.error('请填写数据源名称与连接地址');
      return;
    }
    setList((prev) => [
      {
        id: `ds-${Date.now()}`,
        name,
        dsType: url.includes('postgresql') ? 'pg' : 'mysql',
        url,
        username,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      },
      ...prev,
    ]);
    setDialogOpen(false);
    setName('');
    toast.success('数据源已新增');
  };

  return (
    <PageContainer pageTitle="数据源管理" pageDescription="代码生成器多数据源配置与连通性测试">
      <DataTable
        table={table}
        toolbarActions={
          <AuthGuard value="gen_datasource_add">
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus className="size-3.5" />
              新增数据源
            </Button>
          </AuthGuard>
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新增数据源</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>名称</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>JDBC URL</Label>
              <Input value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>用户名</Label>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} />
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
