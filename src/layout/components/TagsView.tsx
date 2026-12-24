import { useId } from 'react';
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

interface FolderTabShellProps {
  active: boolean;
  isFirst: boolean;
  isLast: boolean;
  nextIsActive: boolean;
}

function FolderTabShell({ active, isFirst, isLast, nextIsActive }: FolderTabShellProps) {
  const dividerId = useId();
  const showInactiveDivider = !active && !isLast && !nextIsActive;

  return (
    <span
      aria-hidden="true"
      data-slot="folder-tab-shell"
      className="pointer-events-none absolute inset-0 flex select-none"
    >
      {/* Left wing / rounded start cap */}
      {isFirst ? (
        <svg
          width="18"
          height="34"
          viewBox="0 0 18 34"
          fill="none"
          className="h-full w-[18px] shrink-0 overflow-visible"
        >
          {active ? (
            <>
              <path
                d="M 0 34 L 0 33.5 C 3.5 33.5 4.5 31.5 4.5 28 L 4.5 13.5 C 4.5 6.3 10.3 0.5 17.5 0.5 L 18 0.5 L 18 34 Z"
                fill="var(--tab-fill)"
              />
              <path
                d="M 0 33.5 C 3.5 33.5 4.5 31.5 4.5 28 L 4.5 13.5 C 4.5 6.3 10.3 0.5 17.5 0.5 L 18 0.5"
                stroke="var(--folder-tab-border)"
                strokeWidth="1"
              />
            </>
          ) : (
            <path
              d="M 4.5 34 L 4.5 13.5 C 4.5 6.3 10.3 0 17.5 0 L 18 0 L 18 34 Z"
              fill="var(--tab-fill)"
            />
          )}
        </svg>
      ) : (
        <svg
          width="28"
          height="34"
          viewBox="0 0 28 34"
          fill="none"
          className="h-full w-7 shrink-0 overflow-visible"
        >
          {active ? (
            <>
              <path
                d="M 0 34 L 0 33.5 L 0.5 33.5 C 14 33.5 15.5 0.5 28 0.5 L 28 34 Z"
                fill="var(--tab-fill)"
              />
              <path
                d="M 0 33.5 L 0.5 33.5 C 14 33.5 15.5 0.5 28 0.5"
                stroke="var(--folder-tab-border)"
                strokeWidth="1"
              />
            </>
          ) : (
            <path d="M 0 0 L 28 0 L 28 34 L 0 34 Z" fill="var(--tab-fill)" />
          )}
        </svg>
      )}

      {/* Fluid center body */}
      <span
        className={cn(
          '-mx-[0.5px] h-full flex-1 bg-[var(--tab-fill)] transition-colors duration-150',
          active && 'border-t border-[var(--folder-tab-border)]'
        )}
      />

      {/* Right S-curve wing */}
      <svg
        width="28"
        height="34"
        viewBox="0 0 28 34"
        fill="none"
        className="h-full w-7 shrink-0 overflow-visible"
      >
        {showInactiveDivider && (
          <defs>
            <linearGradient id={dividerId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--folder-tab-border)" stopOpacity="0" />
              <stop offset="25%" stopColor="var(--folder-tab-border)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--folder-tab-border)" stopOpacity="0.95" />
            </linearGradient>
          </defs>
        )}
        {active ? (
          <>
            <path
              d="M 0 0.5 C 12.5 0.5 14 33.5 27.5 33.5 L 28 33.5 L 28 34 L 0 34 Z"
              fill="var(--tab-fill)"
            />
            <path
              d="M 0 0.5 C 12.5 0.5 14 33.5 27.5 33.5 L 28 33.5"
              stroke="var(--folder-tab-border)"
              strokeWidth="1"
            />
          </>
        ) : nextIsActive ? (
          <path d="M 0 0 L 28 0 L 28 34 L 0 34 Z" fill="var(--tab-fill)" />
        ) : (
          <>
            <path
              d="M 0 0 C 12.5 0 14 33.5 27.5 33.5 L 28 33.5 L 28 34 L 0 34 Z"
              fill="var(--tab-fill)"
            />
            {showInactiveDivider && (
              <path
                d="M 0 0.5 C 12.5 0.5 14 33.5 27.5 33.5"
                stroke={`url(#${dividerId})`}
                strokeWidth="1"
              />
            )}
          </>
        )}
      </svg>
    </span>
  );
}

interface SortableTabItemProps {
  tab: WorkspaceTab;
  index: number;
  total: number;
  active: boolean;
  nextIsActive: boolean;
  isFolderStyle: boolean;
  dirty: boolean;
  showIcon: boolean;
  sortable: boolean;
  onSelect: (tab: WorkspaceTab) => void;
  onClose: (tab: WorkspaceTab) => void;
  onAction: (action: ContextMenuAction, tab: WorkspaceTab) => void;
}

function SortableTabItem({
  tab,
  index,
  total,
  active,
  nextIsActive,
  isFolderStyle,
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

  const isFirst = index === 0;
  const isLast = index === total - 1;

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...(isFolderStyle
      ? { zIndex: isDragging ? 900 : active ? 700 : Math.max(1, 500 - index) }
      : undefined),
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
              isFolderStyle
                ? cn(
                    'folder-tab-item group relative inline-flex h-[34px] shrink-0 cursor-pointer items-center text-[13px] font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground',
                    !isFirst && '-ml-7',
                    active && 'tag-item-active text-primary hover:text-primary',
                    isDragging && 'opacity-75'
                  )
                : cn(
                    'group inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 border border-transparent px-2.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground',
                    active && 'tag-item-active',
                    isDragging && 'opacity-50'
                  )
            )}
          />
        }
      >
        {isFolderStyle ? (
          <>
            <FolderTabShell
              active={active}
              isFirst={isFirst}
              isLast={isLast}
              nextIsActive={nextIsActive}
            />
            <span
              className={cn(
                'relative z-10 inline-flex items-center gap-1.5',
                isFirst ? 'pl-5 pr-7' : 'pl-7 pr-7'
              )}
            >
              {showIcon && (
                <AppIcon name={tab.meta.icon} routePath={tab.path} className="size-3.5" />
              )}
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
                  className="ml-0.5 rounded-sm p-0.5 opacity-60 transition-opacity hover:bg-muted/80 hover:opacity-100"
                >
                  <X className="size-3" />
                </button>
              )}
            </span>
          </>
        ) : (
          <>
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
          </>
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
  const isFolderStyle = themeConfig.tagsStyle === 'tags-style-folder';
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

  const tabsContent = (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext
        items={list.map((tab) => tab.fullPath)}
        strategy={horizontalListSortingStrategy}
      >
        {list.map((tab, index) => (
          <SortableTabItem
            key={tab.fullPath}
            tab={tab}
            index={index}
            total={list.length}
            active={tab.fullPath === currentFullPath}
            nextIsActive={list[index + 1]?.fullPath === currentFullPath}
            isFolderStyle={isFolderStyle}
            dirty={drafts.includes(tab.fullPath)}
            showIcon={themeConfig.isTagsviewIcon || isFolderStyle}
            sortable={themeConfig.isSortableTagsView}
            onSelect={(selected) => navigate(selected.fullPath)}
            onClose={(closing) =>
              void close(closing.fullPath, currentFullPath, (next) => navigate(next))
            }
            onAction={(action, target) => void onMenuAction(action, target)}
          />
        ))}
      </SortableContext>
    </DndContext>
  );

  return (
    <div
      data-slot="tags-view"
      className={cn(
        isFolderStyle
          ? 'flex h-10 shrink-0 items-end overflow-x-auto bg-background pt-1.5 no-scrollbar'
          : 'flex h-9 shrink-0 items-end gap-1 overflow-x-auto border-b border-border/60 bg-background/80 px-3 no-scrollbar',
        themeConfig.tagsStyle
      )}
    >
      {isFolderStyle ? (
        <div className="relative flex min-w-full items-end px-3">
          {tabsContent}
          <span
            aria-hidden="true"
            data-slot="folder-tabs-baseline"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[600] h-px bg-[var(--folder-tab-border)]"
          />
        </div>
      ) : (
        tabsContent
      )}
    </div>
  );
}
