import { useMemo, useState } from 'react';
import { Building2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_DEPT_TREE, type DeptNode } from '@/api/admin/dept';
import { AuthGuard } from '@/components/business/AuthGuard';
import { DelWrap } from '@/components/business/DelWrap';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

function flattenDepts(
  nodes: DeptNode[],
  keyword: string,
  depth = 0
): Array<{ node: DeptNode; depth: number }> {
  const res: Array<{ node: DeptNode; depth: number }> = [];
  for (const node of nodes) {
    const children = node.children ? flattenDepts(node.children, keyword, depth + 1) : [];
    if (!keyword || node.name.toLowerCase().includes(keyword.toLowerCase()) || children.length > 0) {
      res.push({ node, depth });
      res.push(...children);
    }
  }
  return res;
}

function removeDeptNode(nodes: DeptNode[], id: string): DeptNode[] {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => (n.children ? { ...n, children: removeDeptNode(n.children, id) } : n));
}

export default function DeptManagementPage() {
  const [tree, setTree] = useState<DeptNode[]>(DEMO_DEPT_TREE);
  const [keyword, setKeyword] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<DeptNode | null>(null);
  const [name, setName] = useState('');
  const [sortOrder, setSortOrder] = useState(1);

  const rows = useMemo(() => flattenDepts(tree, keyword), [tree, keyword]);

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('请输入部门名称');
      return;
    }
    if (editing) {
      const patch = (nodes: DeptNode[]): DeptNode[] =>
        nodes.map((n) =>
          n.id === editing.id
            ? { ...n, name, sortOrder }
            : n.children
              ? { ...n, children: patch(n.children) }
              : n
        );
      setTree(patch(tree));
      toast.success('部门信息已更新');
    } else {
      setTree([
        ...tree,
        {
          id: String(Date.now()),
          parentId: '0',
          name,
          sortOrder,
          createTime: new Date().toISOString().slice(0, 10),
        },
      ]);
      toast.success('部门创建成功');
    }
    setDialogOpen(false);
  };

  return (
    <PageContainer
      pageTitle="部门管理"
      pageDescription="企业组织架构树维护"
      pageHeaderAction={
        <AuthGuard value="sys_dept_add">
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setName('');
              setSortOrder(1);
              setDialogOpen(true);
            }}
          >
            <Plus className="size-3.5" />
            新增部门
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
            placeholder="搜索部门名称..."
            className="pl-8"
          />
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>部门名称</TableHead>
                <TableHead>排序</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ node, depth }) => (
                <TableRow key={node.id}>
                  <TableCell>
                    <div
                      style={{ paddingLeft: `${depth * 20}px` }}
                      className="flex items-center gap-2 font-medium"
                    >
                      <Building2 className="size-4 text-muted-foreground" />
                      <span>{node.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{node.sortOrder}</TableCell>
                  <TableCell className="text-muted-foreground">{node.createTime || '-'}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <AuthGuard value="sys_dept_edit">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => {
                            setEditing(node);
                            setName(node.name);
                            setSortOrder(node.sortOrder);
                            setDialogOpen(true);
                          }}
                        >
                          <Pencil className="size-3.5" />
                          编辑
                        </Button>
                      </AuthGuard>
                      <AuthGuard value="sys_dept_del">
                        <DelWrap
                          description={`确认删除部门「${node.name}」吗？`}
                          onConfirm={() => {
                            setTree(removeDeptNode(tree, node.id));
                            toast.success('部门已删除');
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
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? '编辑部门' : '新增部门'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>部门名称</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>排序权重</Label>
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
