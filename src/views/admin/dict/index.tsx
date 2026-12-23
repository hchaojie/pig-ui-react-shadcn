import { useEffect, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { fetchDictList, type DictItemRecord, type DictRecord } from '@/api/admin/dict';
import { AuthGuard } from '@/components/business/AuthGuard';
import { DelWrap } from '@/components/business/DelWrap';
import { DataTable } from '@/components/data-table/data-table';
import { PageContainer } from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { useDataTable } from '@/hooks/useDataTable';
import { Session } from '@/utils/storage';
import { cn } from '@/lib/utils';

const DEMO_DICTS: DictRecord[] = [
  { id: 'd-1', dictKey: 'lock_flag', description: '用户锁定状态' },
  { id: 'd-2', dictKey: 'menu_type_dict', description: '菜单资源类型' },
  { id: 'd-3', dictKey: 'log_type', description: '审计日志类型' },
];

const DEMO_DICT_ITEMS: DictItemRecord[] = [
  { id: 'di-1', dictId: 'd-1', dictKey: 'lock_flag', label: '有效', value: '0', sortOrder: 1 },
  { id: 'di-2', dictId: 'd-1', dictKey: 'lock_flag', label: '锁定', value: '9', sortOrder: 2 },
  { id: 'di-3', dictId: 'd-2', dictKey: 'menu_type_dict', label: '菜单', value: '0', sortOrder: 1 },
  { id: 'di-4', dictId: 'd-2', dictKey: 'menu_type_dict', label: '按钮', value: '1', sortOrder: 2 },
  { id: 'di-5', dictId: 'd-3', dictKey: 'log_type', label: '正常', value: '0', sortOrder: 1 },
  { id: 'di-6', dictId: 'd-3', dictKey: 'log_type', label: '异常', value: '9', sortOrder: 2 },
];

export default function DictManagementPage() {
  const [dicts, setDicts] = useState<DictRecord[]>(DEMO_DICTS);
  const [items, setItems] = useState<DictItemRecord[]>(DEMO_DICT_ITEMS);
  const [selectedDictKey, setSelectedDictKey] = useState<string>('lock_flag');
  const [keyword, setKeyword] = useState('');
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [itemLabel, setItemLabel] = useState('');
  const [itemValue, setItemValue] = useState('');

  useEffect(() => {
    if (Session.getToken() === 'demo-access-token') return;
    void fetchDictList()
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) {
          setDicts(res.data);
          setSelectedDictKey(res.data[0].dictKey);
        }
      })
      .catch(() => {
        // offline demo fallback
      });
  }, []);

  const filteredDicts = useMemo(
    () =>
      dicts.filter(
        (d) =>
          !keyword ||
          d.dictKey.toLowerCase().includes(keyword.toLowerCase()) ||
          d.description.toLowerCase().includes(keyword.toLowerCase())
      ),
    [dicts, keyword]
  );

  const visibleItems = useMemo(
    () => items.filter((item) => item.dictKey === selectedDictKey),
    [items, selectedDictKey]
  );

  const columns = useMemo<ColumnDef<DictItemRecord>[]>(
    () => [
      {
        accessorKey: 'label',
        header: '标签名',
        meta: { label: '标签名', placeholder: '搜索标签...', variant: 'text' },
      },
      {
        accessorKey: 'value',
        header: '数据值',
        meta: { label: '数据值' },
        cell: ({ row }) => (
          <Badge variant="outline" className="font-mono text-xs">
            {row.original.value}
          </Badge>
        ),
      },
      { accessorKey: 'sortOrder', header: '排序', meta: { label: '排序' } },
      {
        id: 'actions',
        header: '操作',
        enableHiding: false,
        enableColumnFilter: false,
        cell: ({ row }) => (
          <AuthGuard value="sys_dict_del">
            <DelWrap
              description={`确认删除字典项「${row.original.label}」吗？`}
              onConfirm={() => {
                setItems((prev) => prev.filter((i) => i.id !== row.original.id));
                toast.success('字典项已删除');
              }}
            >
              {(openConfirm) => (
                <Button variant="ghost" size="xs" className="text-destructive" onClick={openConfirm}>
                  <Trash2 className="size-3.5" />
                  删除
                </Button>
              )}
            </DelWrap>
          </AuthGuard>
        ),
      },
    ],
    []
  );

  const { table } = useDataTable({ data: visibleItems, columns, getRowId: (r) => r.id });

  const handleAddItem = () => {
    if (!itemLabel.trim() || !itemValue.trim()) {
      toast.error('请填写标签名与数据值');
      return;
    }
    const dict = dicts.find((d) => d.dictKey === selectedDictKey);
    setItems((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        dictId: dict?.id ?? '',
        dictKey: selectedDictKey,
        label: itemLabel,
        value: itemValue,
        sortOrder: prev.length + 1,
      },
    ]);
    setItemDialogOpen(false);
    setItemLabel('');
    setItemValue('');
    toast.success('字典项已新增');
  };

  return (
    <PageContainer
      pageTitle="字典管理"
      pageDescription="对接 GET /admin/dict/list，左右可拖拽分栏联动管理字典类型与字典项"
      scrollable={false}
    >
      <ResizablePanelGroup direction="horizontal" className="min-h-0 flex-1 gap-3">
        <ResizablePanel defaultSize={28} minSize={20} maxSize={42}>
          <Card className="flex h-full flex-col gap-2 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索字典类型..."
                className="pl-8"
              />
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto">
              {filteredDicts.map((dict) => (
                <button
                  key={dict.id}
                  type="button"
                  onClick={() => setSelectedDictKey(dict.dictKey)}
                  className={cn(
                    'flex w-full flex-col rounded-lg border border-transparent px-3 py-2 text-left transition-colors hover:bg-muted/70',
                    selectedDictKey === dict.dictKey && 'border-primary/30 bg-primary/10 text-primary'
                  )}
                >
                  <span className="text-sm font-medium">{dict.description}</span>
                  <span className="font-mono text-xs text-muted-foreground">{dict.dictKey}</span>
                </button>
              ))}
            </div>
          </Card>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={72}>
          <div className="h-full overflow-y-auto pr-1">
            <DataTable
              table={table}
              toolbarActions={
                <AuthGuard value="sys_dict_add">
                  <Button size="sm" onClick={() => setItemDialogOpen(true)}>
                    <Plus className="size-3.5" />
                    新增字典项
                  </Button>
                </AuthGuard>
              }
            />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新增字典项 ({selectedDictKey})</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>标签名</Label>
              <Input value={itemLabel} onChange={(e) => setItemLabel(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>数据值</Label>
              <Input value={itemValue} onChange={(e) => setItemValue(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setItemDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddItem}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
