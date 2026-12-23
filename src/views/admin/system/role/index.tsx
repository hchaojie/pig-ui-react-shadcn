import { useCallback, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { KeyRound, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_ROLES, type RoleRecord } from '@/api/admin/role';
import { AuthGuard } from '@/components/business/AuthGuard';
import { DelWrap } from '@/components/business/DelWrap';
import { QueryTree, type TreeNodeData } from '@/components/business/QueryTree';
import { DataTable } from '@/components/data-table/data-table';
import { PageContainer } from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useDataTable } from '@/hooks/useDataTable';

const PERM_TREE: TreeNodeData[] = [
  {
    id: '1000',
    name: '权限管理',
    children: [
      { id: '1001', name: '用户管理' },
      { id: '1002', name: '菜单管理' },
      { id: '1003', name: '角色管理' },
      { id: '1006', name: '日志管理' },
    ],
  },
  {
    id: '3000',
    name: '代码生成',
    children: [
      { id: '3001', name: '数据源管理' },
      { id: '3002', name: '代码生成表' },
    ],
  },
];

export default function RoleManagementPage() {
  const [roles, setRoles] = useState<RoleRecord[]>(DEMO_ROLES);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RoleRecord | null>(null);
  const [roleName, setRoleName] = useState('');
  const [roleCode, setRoleCode] = useState('');
  const [roleDesc, setRoleDesc] = useState('');

  const [permRole, setPermRole] = useState<RoleRecord | null>(null);
  const [checkedMenuIds, setCheckedMenuIds] = useState<string[]>([]);

  const openCreate = () => {
    setEditing(null);
    setRoleName('');
    setRoleCode('ROLE_');
    setRoleDesc('');
    setFormOpen(true);
  };

  const openEdit = useCallback((role: RoleRecord) => {
    setEditing(role);
    setRoleName(role.roleName);
    setRoleCode(role.roleCode);
    setRoleDesc(role.roleDesc);
    setFormOpen(true);
  }, []);

  const handleSave = () => {
    if (!roleName.trim() || !roleCode.trim()) {
      toast.error('请填写角色名称和角色标识');
      return;
    }
    if (editing) {
      setRoles((prev) =>
        prev.map((r) =>
          r.roleId === editing.roleId ? { ...r, roleName, roleCode, roleDesc } : r
        )
      );
      toast.success('角色更新成功');
    } else {
      setRoles((prev) => [
        {
          roleId: String(Date.now()),
          roleName,
          roleCode,
          roleDesc,
          createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
          menuIds: [],
        },
        ...prev,
      ]);
      toast.success('角色创建成功');
    }
    setFormOpen(false);
  };

  const handleSavePerm = () => {
    if (!permRole) return;
    setRoles((prev) =>
      prev.map((r) => (r.roleId === permRole.roleId ? { ...r, menuIds: checkedMenuIds } : r))
    );
    toast.success(`已更新「${permRole.roleName}」的 ${checkedMenuIds.length} 项菜单权限`);
    setPermRole(null);
  };

  const columns = useMemo<ColumnDef<RoleRecord>[]>(
    () => [
      {
        accessorKey: 'roleName',
        header: '角色名称',
        meta: { label: '角色名称', placeholder: '搜索角色名称...', variant: 'text' },
      },
      {
        accessorKey: 'roleCode',
        header: '角色标识',
        meta: { label: '角色标识', placeholder: '搜索角色标识...', variant: 'text' },
        cell: ({ row }) => (
          <Badge variant="outline" className="font-mono text-xs">
            {row.original.roleCode}
          </Badge>
        ),
      },
      { accessorKey: 'roleDesc', header: '角色描述', meta: { label: '角色描述' } },
      { accessorKey: 'createTime', header: '创建时间', meta: { label: '创建时间' } },
      {
        id: 'actions',
        header: '操作',
        enableHiding: false,
        enableColumnFilter: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <AuthGuard value="sys_role_perm">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  setPermRole(row.original);
                  setCheckedMenuIds(row.original.menuIds ?? []);
                }}
              >
                <KeyRound className="size-3.5" />
                权限
              </Button>
            </AuthGuard>
            <AuthGuard value="sys_role_edit">
              <Button variant="ghost" size="xs" onClick={() => openEdit(row.original)}>
                <Pencil className="size-3.5" />
                编辑
              </Button>
            </AuthGuard>
            <AuthGuard value="sys_role_del">
              <DelWrap
                description={`确认删除角色「${row.original.roleName}」吗？`}
                onConfirm={() => {
                  setRoles((prev) => prev.filter((r) => r.roleId !== row.original.roleId));
                  toast.success('角色已删除');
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
          </div>
        ),
      },
    ],
    [openEdit]
  );

  const { table } = useDataTable({ data: roles, columns, getRowId: (r) => r.roleId });

  return (
    <PageContainer pageTitle="角色管理" pageDescription="RBAC 角色维护与菜单权限树分配">
      <DataTable
        table={table}
        toolbarActions={
          <AuthGuard value="sys_role_add">
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-3.5" />
              新增角色
            </Button>
          </AuthGuard>
        }
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? '编辑角色' : '新增角色'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>角色名称</Label>
              <Input value={roleName} onChange={(e) => setRoleName(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>角色标识</Label>
              <Input value={roleCode} onChange={(e) => setRoleCode(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>角色描述</Label>
              <Textarea value={roleDesc} onChange={(e) => setRoleDesc(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(permRole)} onOpenChange={(open) => !open && setPermRole(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>分配菜单权限 — {permRole?.roleName}</DialogTitle>
            <DialogDescription>勾选该角色允许访问的菜单与功能模块</DialogDescription>
          </DialogHeader>
          <div className="max-h-72 overflow-y-auto rounded-lg border p-3">
            <QueryTree
              data={PERM_TREE}
              checkable
              checkedIds={checkedMenuIds}
              onCheckChange={setCheckedMenuIds}
              placeholder="过滤权限节点..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPermRole(null)}>
              取消
            </Button>
            <Button onClick={handleSavePerm}>保存权限</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
