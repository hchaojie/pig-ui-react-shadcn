import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { deptQueries } from '@/api/admin/dept';
import { userMutations, userQueries, type UserRecord } from '@/api/admin/user';
import { AuthGuard } from '@/components/business/AuthGuard';
import { DelWrap } from '@/components/business/DelWrap';
import { DictTag } from '@/components/business/DictTag';
import { QueryTree } from '@/components/business/QueryTree';
import { DataTable } from '@/components/data-table/data-table';
import { PageContainer } from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { UserFormDialog } from '@/features/users/user-form-dialog';
import type { UserFormValues } from '@/features/users/schemas';
import { useDataTable } from '@/hooks/useDataTable';
import { useDict } from '@/hooks/useDict';
import { exportRowsToCsv } from '@/hooks/useTable';

export default function UserManagementPage() {
  const queryClient = useQueryClient();
  const lockDict = useDict('lock_flag');
  const [selectedDeptId, setSelectedDeptId] = useState<string | undefined>(undefined);
  const [localOverrides, setLocalOverrides] = useState<UserRecord[] | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

  const deptQuery = useQuery(deptQueries.tree());
  const usersQuery = useQuery(userQueries.list(selectedDeptId));
  const saveMutation = useMutation(userMutations.save());
  const removeMutation = useMutation(userMutations.remove());

  const rows = useMemo(() => {
    const base = localOverrides ?? usersQuery.data ?? [];
    if (!selectedDeptId) return base;
    return base.filter((u) => u.deptId === selectedDeptId);
  }, [localOverrides, usersQuery.data, selectedDeptId]);

  const handleSave = async (values: UserFormValues) => {
    const isEdit = Boolean(editingUser);
    await saveMutation.mutateAsync({ ...values, isEdit });
    const current = localOverrides ?? usersQuery.data ?? [];
    if (isEdit && editingUser) {
      setLocalOverrides(
        current.map((u) => (u.userId === editingUser.userId ? { ...u, ...values } : u))
      );
      toast.success(`用户 ${values.username} 更新成功`);
    } else {
      const created: UserRecord = {
        userId: String(Date.now()),
        username: values.username,
        name: values.name,
        phone: values.phone,
        email: values.email,
        deptId: values.deptId,
        deptName: values.deptId === '2' ? '平台架构组' : values.deptId === '3' ? '运维安全组' : '研发中心',
        roleNames: ['普通用户'],
        lockFlag: values.lockFlag,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      };
      setLocalOverrides([created, ...current]);
      toast.success(`用户 ${values.username} 创建成功`);
    }
    setDialogOpen(false);
    void queryClient.invalidateQueries({ queryKey: userQueries.all() });
  };

  const handleDelete = useCallback(
    async (ids: string[]) => {
      if (ids.length === 0) return;
      await removeMutation.mutateAsync(ids);
      setLocalOverrides((prev) => {
        const current = prev ?? usersQuery.data ?? [];
        return current.filter((u) => !ids.includes(u.userId));
      });
      toast.success(`已删除 ${ids.length} 条用户记录`);
    },
    [removeMutation, usersQuery.data]
  );

  const columns = useMemo<ColumnDef<UserRecord>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(Boolean(checked))}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(Boolean(checked))}
            aria-label="Select row"
          />
        ),
        enableHiding: false,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'username',
        header: '用户名',
        meta: {
          label: '用户名',
          placeholder: '搜索用户名...',
          variant: 'text',
        },
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.username}</div>
            <div className="text-xs text-muted-foreground">{row.original.name}</div>
          </div>
        ),
      },
      {
        accessorKey: 'phone',
        header: '手机号',
        meta: { label: '手机号', placeholder: '搜索手机号...', variant: 'text' },
      },
      {
        accessorKey: 'deptName',
        header: '部门',
        meta: { label: '部门' },
      },
      {
        accessorKey: 'roleNames',
        header: '角色',
        enableColumnFilter: false,
        meta: { label: '角色' },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.roleNames.map((r) => (
              <Badge key={r} variant="secondary">
                {r}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        accessorKey: 'lockFlag',
        header: '状态',
        filterFn: (row, id, value: string[]) => {
          if (!value || value.length === 0) return true;
          return value.includes(String(row.getValue(id)));
        },
        meta: {
          label: '账号状态',
          variant: 'multiSelect',
          options: lockDict.map((d) => ({ label: d.label, value: d.value })),
        },
        cell: ({ row }) => <DictTag type="lock_flag" value={row.original.lockFlag} />,
      },
      {
        accessorKey: 'createTime',
        header: '创建时间',
        meta: { label: '创建时间' },
      },
      {
        id: 'actions',
        header: '操作',
        enableHiding: false,
        enableColumnFilter: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <AuthGuard value="sys_user_edit">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  setEditingUser(row.original);
                  setDialogOpen(true);
                }}
              >
                <Pencil className="size-3.5" />
                编辑
              </Button>
            </AuthGuard>
            <AuthGuard value="sys_user_del">
              <DelWrap
                description={`确认删除用户「${row.original.username}」吗？`}
                onConfirm={() => handleDelete([row.original.userId])}
              >
                {(openConfirm) => (
                  <Button variant="ghost" size="xs" className="text-destructive" onClick={openConfirm}>
                    <Trash2 className="size-3.5" />
                    删除
                  </Button>
                )}
              </DelWrap>
            </AuthGuard>
          </div>
        ),
      },
    ],
    [lockDict, handleDelete]
  );

  const { table } = useDataTable({
    data: rows,
    columns,
    getRowId: (r) => r.userId,
  });

  const selectedIds = table.getFilteredSelectedRowModel().rows.map((r) => r.original.userId);

  return (
    <PageContainer
      pageTitle="用户管理"
      pageDescription="左侧部门树支持拖拽调整宽度，右侧表格由 column.meta 自动生成多条件筛选工具栏"
      scrollable={false}
    >
      <ResizablePanelGroup direction="horizontal" className="min-h-0 flex-1 gap-3">
        <ResizablePanel defaultSize={22} minSize={16} maxSize={36} className="hidden md:block">
          <Card className="h-full p-3">
            <QueryTree
              data={deptQuery.data ?? []}
              selectedId={selectedDeptId}
              onSelect={(node) => setSelectedDeptId(node?.id)}
              placeholder="搜索部门..."
              showAllOption
            />
          </Card>
        </ResizablePanel>

        <ResizableHandle withHandle className="hidden md:flex" />

        <ResizablePanel defaultSize={78} className="min-w-0">
          <div className="h-full overflow-y-auto pr-1">
            <DataTable
              table={table}
              isLoading={usersQuery.isLoading}
              toolbarActions={
                <>
                  <AuthGuard value="sys_user_add">
                    <Button
                      size="sm"
                      onClick={() => {
                        setEditingUser(null);
                        setDialogOpen(true);
                      }}
                    >
                      <Plus className="size-3.5" />
                      新增用户
                    </Button>
                  </AuthGuard>

                  {selectedIds.length > 0 && (
                    <AuthGuard value="sys_user_del">
                      <DelWrap
                        description={`确认批量删除选中的 ${selectedIds.length} 名用户吗？`}
                        onConfirm={async () => {
                          await handleDelete(selectedIds);
                          table.resetRowSelection();
                        }}
                      >
                        {(openConfirm) => (
                          <Button variant="destructive" size="sm" onClick={openConfirm}>
                            <Trash2 className="size-3.5" />
                            批量删除 ({selectedIds.length})
                          </Button>
                        )}
                      </DelWrap>
                    </AuthGuard>
                  )}

                  <AuthGuard value="sys_user_export">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        exportRowsToCsv(
                          'pig-users.csv',
                          [
                            { key: 'username', label: '用户名' },
                            { key: 'name', label: '姓名' },
                            { key: 'phone', label: '手机号' },
                            { key: 'deptName', label: '部门' },
                            { key: 'createTime', label: '创建时间' },
                          ],
                          rows
                        );
                        toast.success('已导出 CSV 文件');
                      }}
                    >
                      <Download className="size-3.5" />
                      导出
                    </Button>
                  </AuthGuard>
                </>
              }
            />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      <UserFormDialog
        open={dialogOpen}
        initialUser={editingUser}
        submitting={saveMutation.isPending}
        onOpenChange={setDialogOpen}
        onSubmit={handleSave}
      />
    </PageContainer>
  );
}
