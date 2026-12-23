import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, ChevronRight, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { addMenuObj, delMenuObj, fetchMenuTree, putMenuObj } from '@/api/admin/menu';
import { AppIcon } from '@/components/business/AppIcon';
import { AuthGuard } from '@/components/business/AuthGuard';
import { DelWrap } from '@/components/business/DelWrap';
import { DictTag } from '@/components/business/DictTag';
import { IconSelector } from '@/components/business/IconSelector';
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
import { getDefaultMenuIcon } from '@/lib/icons';
import { useTabDraft } from '@/stores/workspaceTabs';
import { Session } from '@/utils/storage';

interface MenuItemNode {
  id: string;
  parentId: string;
  name: string;
  path: string;
  icon?: string;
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
    icon: 'ele-Lock',
    menuType: '0',
    sortOrder: 1,
    children: [
      {
        id: '1001',
        parentId: '1000',
        name: '用户管理',
        path: '/admin/system/user/index',
        icon: 'ele-User',
        permission: 'sys_user_view',
        menuType: '0',
        sortOrder: 1,
        children: [
          { id: '10011', parentId: '1001', name: '用户新增', path: '', permission: 'sys_user_add', menuType: '1', sortOrder: 1 },
          { id: '10012', parentId: '1001', name: '用户删除', path: '', permission: 'sys_user_del', menuType: '1', sortOrder: 2 },
        ],
      },
      { id: '1002', parentId: '1000', name: '菜单管理', path: '/admin/system/menu/index', icon: 'ele-Menu', permission: 'sys_menu_view', menuType: '0', sortOrder: 2 },
      { id: '1003', parentId: '1000', name: '角色管理', path: '/admin/system/role/index', icon: 'ele-UserFilled', permission: 'sys_role_view', menuType: '0', sortOrder: 3 },
      { id: '1004', parentId: '1000', name: '部门管理', path: '/admin/system/dept/index', icon: 'ele-OfficeBuilding', permission: 'sys_dept_view', menuType: '0', sortOrder: 4 },
      { id: '1005', parentId: '1000', name: '字典管理', path: '/admin/dict/index', icon: 'ele-Collection', permission: 'sys_dict_view', menuType: '0', sortOrder: 5 },
      { id: '1006', parentId: '1000', name: '日志管理', path: '/admin/log/index', icon: 'ele-Document', permission: 'sys_log_view', menuType: '0', sortOrder: 6 },
    ],
  },
  {
    id: '2000',
    parentId: '-1',
    name: '运维工具',
    path: '/tools',
    icon: 'ele-Tools',
    menuType: '0',
    sortOrder: 2,
    children: [
      { id: '2001', parentId: '2000', name: '定时任务', path: '/tools/job-manage/index', icon: 'ele-Timer', menuType: '0', sortOrder: 1 },
      { id: '2002', parentId: '2000', name: '消息管理', path: '/tools/message/index', icon: 'ele-Message', menuType: '0', sortOrder: 2 },
    ],
  },
  {
    id: '3000',
    parentId: '-1',
    name: '代码生成',
    path: '/gen',
    icon: 'ele-Cpu',
    menuType: '0',
    sortOrder: 3,
    children: [
      { id: '3001', parentId: '3000', name: '数据源管理', path: '/gen/datasource/index', icon: 'ele-Coin', menuType: '0', sortOrder: 1 },
      { id: '3002', parentId: '3000', name: '代码生成表', path: '/gen/table/index', icon: 'ele-Grid', menuType: '0', sortOrder: 2 },
    ],
  },
];

function normalizeBackendMenuTree(rawList: any[]): MenuItemNode[] {
  return rawList.map((item) => {
    const path = String(item.path ?? '');
    const name = String(item.name ?? item.label ?? '');
    const menuType = String(item.menuType ?? item.type ?? '0') === '1' ? '1' : '0';
    const rawIcon = item.meta?.icon || item.icon || '';
    const icon = menuType === '0' ? rawIcon || getDefaultMenuIcon(path, name) : '';
    return {
      id: String(item.id ?? item.menuId),
      parentId: String(item.parentId ?? '-1'),
      name,
      path,
      icon,
      permission: item.permission ? String(item.permission) : undefined,
      menuType,
      sortOrder: Number(item.sortOrder ?? item.weight ?? 0),
      children: Array.isArray(item.children) && item.children.length > 0
        ? normalizeBackendMenuTree(item.children)
        : undefined,
    };
  });
}

const menuSchema = z.object({
  name: z.string().min(1, '请输入菜单名称'),
  path: z.string(),
  icon: z.string().optional(),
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

  useEffect(() => {
    const token = Session.getToken();
    if (!token || token === 'demo-access-token') return;
    void fetchMenuTree()
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) {
          setMenus(normalizeBackendMenuTree(res.data));
        }
      })
      .catch(() => {
        // 离线或后端未就绪时自动保留默认菜单树
      });
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<MenuFormValues>({
    resolver: zodResolver(menuSchema),
    defaultValues: { name: '', path: '', icon: 'ele-DataBoard', permission: '', sortOrder: 1 },
  });

  useTabDraft(dialogOpen && isDirty);

  const visibleRows = useMemo(
    () => flattenVisible(menus, expanded, keyword),
    [menus, expanded, keyword]
  );

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', path: '', icon: 'ele-DataBoard', permission: '', sortOrder: 1 });
    setDialogOpen(true);
  };

  const openEdit = (item: MenuItemNode) => {
    setEditing(item);
    reset({
      name: item.name,
      path: item.path,
      icon: item.icon || getDefaultMenuIcon(item.path, item.name),
      permission: item.permission ?? '',
      sortOrder: item.sortOrder,
    });
    setDialogOpen(true);
  };

  const onSubmit = async (vals: MenuFormValues) => {
    const isDemo = !Session.getToken() || Session.getToken() === 'demo-access-token';
    const resolvedIcon = vals.icon || getDefaultMenuIcon(vals.path, vals.name);

    if (editing) {
      if (!isDemo) {
        try {
          await putMenuObj({
            menuId: editing.id,
            parentId: editing.parentId,
            name: vals.name,
            path: vals.path,
            icon: resolvedIcon,
            permission: vals.permission,
            sortOrder: vals.sortOrder,
            menuType: editing.menuType,
          });
        } catch {
          // 演示/只读环境下保持本地预览同步
        }
      }
      const updateTree = (list: MenuItemNode[]): MenuItemNode[] =>
        list.map((item) =>
          item.id === editing.id
            ? { ...item, ...vals, icon: resolvedIcon }
            : item.children
              ? { ...item, children: updateTree(item.children) }
              : item
        );
      setMenus(updateTree(menus));
      toast.success(`菜单「${vals.name}」已更新`);
    } else {
      const payload = {
        parentId: '-1',
        name: vals.name,
        path: vals.path,
        icon: resolvedIcon,
        permission: vals.permission,
        menuType: vals.path ? ('0' as const) : ('1' as const),
        sortOrder: vals.sortOrder,
      };
      if (!isDemo) {
        try {
          await addMenuObj(payload);
        } catch {
          // 演示/只读环境下保持本地预览同步
        }
      }
      setMenus([
        ...menus,
        {
          id: String(Date.now()),
          ...payload,
        },
      ]);
      toast.success(`菜单「${vals.name}」已创建`);
    }
    setDialogOpen(false);
  };

  return (
    <PageContainer
      pageTitle="菜单管理"
      pageDescription="树形 RBAC 路由、可视化菜单图标配置与按钮权限标识管理"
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
                <TableHead>图标</TableHead>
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
                            {isOpen ? (
                              <ChevronDown className="size-3.5" />
                            ) : (
                              <ChevronRight className="size-3.5" />
                            )}
                          </button>
                        ) : (
                          <span className="w-4.5" />
                        )}
                        <span>{node.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {node.menuType === '0' ? (
                        <div className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <AppIcon
                            name={node.icon}
                            routePath={node.path}
                            title={node.name}
                            className="size-4 text-foreground/80"
                          />
                          <span className="hidden font-mono text-[11px] xl:inline">
                            {node.icon || getDefaultMenuIcon(node.path, node.name)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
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
                            onConfirm={async () => {
                              if (Session.getToken() && Session.getToken() !== 'demo-access-token') {
                                try {
                                  await delMenuObj(node.id);
                                } catch {
                                  // ignore offline/demo error
                                }
                              }
                              setMenus(removeFromTree(menus, node.id));
                              toast.success('删除成功');
                            }}
                          >
                            {(openConfirm) => (
                              <Button
                                variant="ghost"
                                size="xs"
                                className="text-destructive"
                                onClick={openConfirm}
                              >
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
          <form onSubmit={handleSubmit((vals) => void onSubmit(vals))} className="space-y-3.5">
            <div className="space-y-1">
              <Label>菜单名称</Label>
              <Input {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>菜单图标</Label>
              <IconSelector
                value={watch('icon') ?? ''}
                onChange={(iconName) => setValue('icon', iconName, { shouldDirty: true })}
              />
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
