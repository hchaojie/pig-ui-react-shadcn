import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, ChevronRight, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { AuthGuard } from '@/components/business/AuthGuard';
import { DelWrap } from '@/components/business/DelWrap';
import { DictTag } from '@/components/business/DictTag';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTabDraft } from '@/stores/workspaceTabs';

interface MenuItemNode {
  id: string;
  parentId: string;
  name: string;
  path: string;
  permission?: string;
  menuType: '0' | '1';
  sortOrder: number;
  children?: MenuItemNode[];
}

const INITIAL_MENUS: MenuItemNode[] = [
  {
    id: '1000',
    parentId: '-1',
    name: '权限管理',
    path: '/admin',
    menuType: '0',
    sortOrder: 1,
    children: [
      {
        id: '1001',
        parentId: '1000',
        name: '用户管理',
        path: '/admin/system/user/index',
        permission: 'sys_user_view',
        menuType: '0',
        sortOrder: 1,
        children: [
          { id: '10011', parentId: '1001', name: '用户新增', path: '', permission: 'sys_user_add', menuType: '1', sortOrder: 1 },
          { id: '10012', parentId: '1001', name: '用户删除', path: '', permission: 'sys_user_del', menuType: '1', sortOrder: 2 },
        ],
      },
      { id: '1002', parentId: '1000', name: '菜单管理', path: '/admin/system/menu/index', permission: 'sys_menu_view', menuType: '0', sortOrder: 2 },
      { id: '1003', parentId: '1000', name: '角色管理', path: '/admin/system/role/index', permission: 'sys_role_view', menuType: '0', sortOrder: 3 },
    ],
  },
  {
    id: '3000',
    parentId: '-1',
    name: '代码生成',
    path: '/gen',
    menuType: '0',
    sortOrder: 2,
    children: [
      { id: '3001', parentId: '3000', name: '数据源管理', path: '/gen/datasource/index', menuType: '0', sortOrder: 1 },
      { id: '3002', parentId: '3000', name: '代码生成表', path: '/gen/table/index', menuType: '0', sortOrder: 2 },
    ],
  },
];

const menuSchema = z.object({
  name: z.string().min(1, '请输入菜单名称'),
  path: z.string(),
  permission: z.string().optional(),
  sortOrder: z.number().min(0),
});

type MenuFormValues = z.infer<typeof menuSchema>;

function flattenVisible(
  nodes: MenuItemNode[],
  expanded: Record<string, boolean>,
  keyword: string,
  depth = 0
): Array<{ node: MenuItemNode; depth: number }> {
  const out: Array<{ node: MenuItemNode; depth: number }> = [];
  for (const node of nodes) {
    const matchSelf = !keyword || node.name.toLowerCase().includes(keyword.toLowerCase());
    const childRows = node.children?.length
      ? flattenVisible(node.children, expanded, keyword, depth + 1)
      : [];
    if (matchSelf || childRows.length > 0) {
      out.push({ node, depth });
      if (expanded[node.id] ?? true) {
        out.push(...childRows);
      }
    }
  }
  return out;
}

function removeFromTree(nodes: MenuItemNode[], id: string): MenuItemNode[] {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => (n.children ? { ...n, children: removeFromTree(n.children, id) } : n));
}

export default function MenuManagementPage() {
  const [menus, setMenus] = useState<MenuItemNode[]>(INITIAL_MENUS);
  const [keyword, setKeyword] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItemNode | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<MenuFormValues>({
    resolver: zodResolver(menuSchema),
    defaultValues: { name: '', path: '', permission: '', sortOrder: 1 },
  });

  useTabDraft(dialogOpen && isDirty);

  const visibleRows = useMemo(
    () => flattenVisible(menus, expanded, keyword),
    [menus, expanded, keyword]
  );

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', path: '', permission: '', sortOrder: 1 });
    setDialogOpen(true);
  };

  const openEdit = (item: MenuItemNode) => {
    setEditing(item);
    reset({
      name: item.name,
      path: item.path,
      permission: item.permission ?? '',
      sortOrder: item.sortOrder,
    });
    setDialogOpen(true);
  };

  const onSubmit = (vals: MenuFormValues) => {
    if (editing) {
      const updateTree = (list: MenuItemNode[]): MenuItemNode[] =>
        list.map((item) =>
          item.id === editing.id
            ? { ...item, ...vals }
            : item.children
              ? { ...item, children: updateTree(item.children) }
              : item
        );
      setMenus(updateTree(menus));
      toast.success(`菜单「${vals.name}」已更新`);
    } else {
      setMenus([
        ...menus,
        {
          id: String(Date.now()),
          parentId: '-1',
          name: vals.name,
          path: vals.path,
          permission: vals.permission,
          menuType: vals.path ? '0' : '1',
          sortOrder: vals.sortOrder,
        },
      ]);
      toast.success(`菜单「${vals.name}」已创建`);
    }
    setDialogOpen(false);
  };

  return (
    <PageContainer
      pageTitle="菜单管理"
      pageDescription="树形 RBAC 路由与按钮权限标识管理"
      pageHeaderAction={
        <AuthGuard value="sys_menu_add">
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-3.5" />
            新增菜单
          </Button>
        </AuthGuard>
      }
    >
      <div className="space-y-3">
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索菜单名称..."
            className="pl-8"
          />
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>菜单名称</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>路由路径</TableHead>
                <TableHead>权限标识</TableHead>
                <TableHead>排序</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRows.map(({ node, depth }) => {
                const hasChildren = Boolean(node.children?.length);
                const isOpen = expanded[node.id] ?? true;
                return (
                  <TableRow key={node.id}>
                    <TableCell>
                      <div
                        style={{ paddingLeft: `${depth * 20}px` }}
                        className="flex items-center gap-1.5 font-medium"
                      >
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={() => setExpanded((e) => ({ ...e, [node.id]: !isOpen }))}
                            className="rounded p-0.5 hover:bg-muted"
                          >
                            {isOpen ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                          </button>
                        ) : (
                          <span className="w-4.5" />
                        )}
                        <span>{node.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <DictTag type="menu_type_dict" value={node.menuType} />
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {node.path || '-'}
                    </TableCell>
                    <TableCell>
                      {node.permission ? (
                        <Badge variant="outline" className="font-mono text-[11px]">
                          {node.permission}
                        </Badge>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>{node.sortOrder}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <AuthGuard value="sys_menu_edit">
                          <Button variant="ghost" size="xs" onClick={() => openEdit(node)}>
                            <Pencil className="size-3.5" />
                            编辑
                          </Button>
                        </AuthGuard>
                        <AuthGuard value="sys_menu_del">
                          <DelWrap
                            description={`确定删除菜单「${node.name}」吗？`}
                            onConfirm={() => {
                              setMenus(removeFromTree(menus, node.id));
                              toast.success('删除成功');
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
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? '编辑菜单' : '新增菜单'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div className="space-y-1">
              <Label>菜单名称</Label>
              <Input {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>路由路径</Label>
              <Input {...register('path')} placeholder="/admin/system/xxx/index" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>权限标识</Label>
                <Input {...register('permission')} placeholder="sys_xxx_add" />
              </div>
              <div className="space-y-1">
                <Label>排序权重</Label>
                <Input type="number" {...register('sortOrder', { valueAsNumber: true })} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                取消
              </Button>
              <Button type="submit">保存</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
