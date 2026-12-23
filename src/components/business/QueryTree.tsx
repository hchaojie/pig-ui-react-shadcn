import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface TreeNodeData {
  id: string;
  name: string;
  children?: TreeNodeData[];
}

export interface QueryTreeProps {
  data: TreeNodeData[];
  selectedId?: string;
  onSelect?: (node: TreeNodeData | null) => void;
  checkable?: boolean;
  checkedIds?: string[];
  onCheckChange?: (ids: string[]) => void;
  placeholder?: string;
  showAllOption?: boolean;
}

function filterTree(nodes: TreeNodeData[], keyword: string): TreeNodeData[] {
  if (!keyword.trim()) return nodes;
  const lower = keyword.toLowerCase();
  const result: TreeNodeData[] = [];
  for (const node of nodes) {
    const matchedChildren = node.children ? filterTree(node.children, keyword) : [];
    if (node.name.toLowerCase().includes(lower) || matchedChildren.length > 0) {
      result.push({ ...node, children: matchedChildren.length ? matchedChildren : node.children });
    }
  }
  return result;
}

export function QueryTree({
  data,
  selectedId,
  onSelect,
  checkable = false,
  checkedIds = [],
  onCheckChange,
  placeholder = '输入关键词过滤...',
  showAllOption = false,
}: QueryTreeProps) {
  const [keyword, setKeyword] = useState('');
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => filterTree(data, keyword), [data, keyword]);

  const toggleCheck = (id: string) => {
    if (!onCheckChange) return;
    if (checkedIds.includes(id)) {
      onCheckChange(checkedIds.filter((item) => item !== id));
    } else {
      onCheckChange([...checkedIds, id]);
    }
  };

  const renderNodes = (nodes: TreeNodeData[], depth = 0) =>
    nodes.map((node) => {
      const hasChildren = Boolean(node.children?.length);
      const isExpanded = !collapsedMap[node.id];
      const isSelected = selectedId === node.id;

      return (
        <div key={node.id}>
          <div
            style={{ paddingLeft: `${depth * 14 + 6}px` }}
            className={cn(
              'flex items-center gap-1.5 rounded-md py-1.5 pr-2 text-sm transition-colors hover:bg-muted/70',
              isSelected && 'bg-primary/12 font-medium text-primary'
            )}
          >
            {hasChildren ? (
              <button
                type="button"
                onClick={() => setCollapsedMap((m) => ({ ...m, [node.id]: !m[node.id] }))}
                className="rounded p-0.5 hover:bg-muted"
                aria-label="Toggle node"
              >
                {isExpanded ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
              </button>
            ) : (
              <span className="w-4.5 shrink-0" />
            )}

            {checkable && (
              <Checkbox
                checked={checkedIds.includes(node.id)}
                onCheckedChange={() => toggleCheck(node.id)}
              />
            )}

            <button
              type="button"
              onClick={() => onSelect?.(node)}
              className="flex-1 truncate text-left"
            >
              {node.name}
            </button>
          </div>

          {hasChildren && isExpanded && renderNodes(node.children!, depth + 1)}
        </div>
      );
    });

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
        <Input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder={placeholder}
          className="pl-8"
        />
      </div>

      <div className="flex-1 space-y-0.5 overflow-y-auto">
        {showAllOption && (
          <button
            type="button"
            onClick={() => onSelect?.(null)}
            className={cn(
              'flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-muted/70',
              !selectedId && 'bg-primary/12 font-medium text-primary'
            )}
          >
            全部部门
          </button>
        )}
        {renderNodes(filtered)}
      </div>
    </div>
  );
}
