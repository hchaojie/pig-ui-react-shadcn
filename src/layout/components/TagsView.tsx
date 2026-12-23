import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Maximize2, Minimize2, RefreshCw, Star, X, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { AppIcon } from '@/components/business/AppIcon';
import { Button } from '@/components/ui/button';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useWorkspaceTabsStore } from '@/stores/workspaceTabs';
import { ContextMenuAction, type WorkspaceTab } from '@/types/route';
import { cn } from '@/lib/utils';

interface SortableTabItemProps {
  tab: WorkspaceTab;
  active: boolean;
  dirty: boolean;
  showIcon: boolean;
  sortable: boolean;
  onSelect: (tab: WorkspaceTab) => void;
  onClose: (tab: WorkspaceTab) => void;
  onAction: (action: ContextMenuAction, tab: WorkspaceTab) => void;
}

function SortableTabItem({
  tab,
  active,
  dirty,
  showIcon,
  sortable,
  onSelect,
  onClose,
  onAction,
}: SortableTabItemProps) {
  const { t } = useTranslation();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: tab.fullPath,
    disabled: !sortable,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={
          <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onSelect(tab)}
            className={cn(
              'group inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 border border-transparent px-2.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground',
              active && 'tag-item-active',
              isDragging && 'opacity-50'
            )}
          />
        }
      >
        {showIcon && <AppIcon name={tab.meta.icon} routePath={tab.path} className="size-3.5" />}
        <span>{t(tab.meta.title || tab.name)}</span>
        {dirty && <span className="size-1.5 rounded-full bg-amber-500" title="未保存更改" />}
        {!tab.meta.isAffix && (
          <button
            type="button"
            aria-label="Close tab"
            onClick={(e) => {
              e.stopPropagation();
              onClose(tab);
            }}
            className="ml-0.5 rounded-sm p-0.5 opacity-60 transition-opacity hover:bg-muted hover:opacity-100"
          >
            <X className="size-3" />
          </button>
        )}
      </ContextMenuTrigger>

      <ContextMenuContent>
        <ContextMenuItem onClick={() => onAction(ContextMenuAction.Refresh, tab)}>
          <RefreshCw />
          {t('tagsView.refresh')}
        </ContextMenuItem>
        {!tab.meta.isAffix && (
          <ContextMenuItem onClick={() => onAction(ContextMenuAction.CloseCurrent, tab)}>
            <X />
            {t('tagsView.close')}
          </ContextMenuItem>
        )}
        <ContextMenuItem onClick={() => onAction(ContextMenuAction.CloseOthers, tab)}>
          <XCircle />
          {t('tagsView.closeOther')}
        </ContextMenuItem>
        <ContextMenuItem
          variant="destructive"
          onClick={() => onAction(ContextMenuAction.CloseAll, tab)}
        >
          <XCircle />
          {t('tagsView.closeAll')}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={() => onAction(ContextMenuAction.Fullscreen, tab)}>
          <Maximize2 />
          {t('tagsView.fullscreen')}
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onAction(ContextMenuAction.Favorite, tab)}>
          <Star />
          {t('tagsView.favorite')}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function TagsView() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const list = useWorkspaceTabsStore((s) => s.list);
  const drafts = useWorkspaceTabsStore((s) => s.drafts);
  const isFullscreen = useWorkspaceTabsStore((s) => s.isFullscreen);
  const setFullscreen = useWorkspaceTabsStore((s) => s.setFullscreen);
  const close = useWorkspaceTabsStore((s) => s.close);
  const reorder = useWorkspaceTabsStore((s) => s.reorder);
  const handleAction = useWorkspaceTabsStore((s) => s.handleAction);

  const currentFullPath = `${location.pathname}${location.search}`;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = list.findIndex((item) => item.fullPath === active.id);
    const newIndex = list.findIndex((item) => item.fullPath === over.id);
    if (oldIndex >= 0 && newIndex >= 0) {
      reorder(oldIndex, newIndex);
    }
  };

  const onMenuAction = async (action: ContextMenuAction, tab: WorkspaceTab) => {
    const ok = await handleAction(action, tab, currentFullPath, (next) => navigate(next));
    if (action === ContextMenuAction.Favorite && ok) {
      toast.success(t('tagsView.favoriteSuccess'));
    }
  };

  if (isFullscreen) {
    return (
      <div className="fixed top-3 right-3 z-50">
        <Button size="sm" variant="secondary" onClick={() => setFullscreen(false)}>
          <Minimize2 className="size-3.5" />
          {t('tagsView.exitFullscreen')}
        </Button>
      </div>
    );
  }

  return (
    <div
      data-slot="tags-view"
      className={cn(
        'flex h-9 shrink-0 items-end gap-1 overflow-x-auto border-b border-border/60 bg-background/80 px-3 no-scrollbar',
        themeConfig.tagsStyle
      )}
    >
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext
          items={list.map((tab) => tab.fullPath)}
          strategy={horizontalListSortingStrategy}
        >
          {list.map((tab) => (
            <SortableTabItem
              key={tab.fullPath}
              tab={tab}
              active={tab.fullPath === currentFullPath}
              dirty={drafts.includes(tab.fullPath)}
              showIcon={themeConfig.isTagsviewIcon}
              sortable={themeConfig.isSortableTagsView}
              onSelect={(selected) => navigate(selected.fullPath)}
              onClose={(closing) => void close(closing.fullPath, currentFullPath, (next) => navigate(next))}
              onAction={(action, target) => void onMenuAction(action, target)}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
