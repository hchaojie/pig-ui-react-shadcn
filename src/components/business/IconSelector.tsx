import { useMemo, useState } from 'react';
import { Copy, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { AppIcon } from '@/components/business/AppIcon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ICON_CATALOG, type IconCategory } from '@/lib/icons';
import { cn } from '@/lib/utils';

export interface IconSelectorProps {
  value?: string;
  onChange?: (iconName: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const CATEGORY_TABS: Array<{ value: 'all' | IconCategory; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'system', label: '系统' },
  { value: 'rbac', label: '权限' },
  { value: 'dev', label: '开发' },
  { value: 'ele', label: '扩展' },
];

export function IconSelector({
  value = '',
  onChange,
  placeholder = '请选择菜单图标',
  disabled = false,
  className,
}: IconSelectorProps) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | IconCategory>('all');

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return ICON_CATALOG.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      if (!kw) return true;
      return (
        item.name.toLowerCase().includes(kw) ||
        item.label.toLowerCase().includes(kw) ||
        item.keywords?.some((k) => k.includes(kw))
      );
    });
  }, [activeTab, keyword]);

  const selectedMeta = useMemo(
    () => ICON_CATALOG.find((item) => item.name === value),
    [value]
  );

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`已复制图标名：${value}`);
    } catch {
      toast.error('复制失败');
    }
  };

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              className="h-8 flex-1 justify-start gap-2 px-2.5 font-normal"
            />
          }
        >
          <AppIcon name={value || 'ele-DataBoard'} className="size-4 text-primary" />
          <span className={cn('flex-1 truncate text-left text-xs', !value && 'text-muted-foreground')}>
            {value ? `${selectedMeta ? `${selectedMeta.label} (${value})` : value}` : placeholder}
          </span>
        </PopoverTrigger>

        <PopoverContent align="start" sideOffset={6} className="w-[360px] p-3">
          <div className="flex flex-col gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索中文名或 ele-* 图标名..."
                className="h-8 pl-8 text-xs"
              />
            </div>

            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as 'all' | IconCategory)}
              className="flex flex-col gap-2"
            >
              <TabsList className="grid h-8 w-full grid-cols-5">
                {CATEGORY_TABS.map((tab) => (
                  <TabsTrigger key={tab.value} value={tab.value} className="px-1 text-xs">
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={activeTab} className="mt-0 w-full">
                {filtered.length > 0 ? (
                  <div className="grid max-h-56 grid-cols-6 gap-2 overflow-x-hidden overflow-y-auto p-0.5">
                    {filtered.map((item) => {
                      const Icon = item.icon;
                      const isSelected = value === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          title={`${item.label} (${item.name})`}
                          aria-label={`${item.label} ${item.name}`}
                          onClick={() => {
                            onChange?.(item.name);
                            setOpen(false);
                          }}
                          className={cn(
                            'flex h-10 w-full items-center justify-center rounded-md border text-foreground/80 transition-colors hover:border-primary/50 hover:bg-accent hover:text-primary',
                            isSelected
                              ? 'border-primary bg-primary/12 text-primary'
                              : 'border-border/70 bg-background'
                          )}
                        >
                          <Icon className="size-4 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-muted-foreground">无匹配图标</div>
                )}
              </TabsContent>
            </Tabs>

            <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
              <span>共 {filtered.length} 个图标</span>
              <span className="max-w-[210px] truncate font-mono">
                {selectedMeta ? `${selectedMeta.label} · ${selectedMeta.name}` : value || '未选择'}
              </span>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {value && !disabled && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onChange?.('')}
          aria-label="清除图标"
          title="清除图标"
        >
          <X className="size-3.5" />
        </Button>
      )}

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        disabled={!value}
        onClick={() => void handleCopy()}
        aria-label="复制图标名"
        title="复制图标名"
      >
        <Copy className="size-3.5" />
      </Button>
    </div>
  );
}
