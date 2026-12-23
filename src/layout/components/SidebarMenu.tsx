import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { AppIcon } from '@/components/business/AppIcon';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { AppRouteRecord } from '@/types/route';
import { cn } from '@/lib/utils';

export interface SidebarMenuProps {
  routes: AppRouteRecord[];
  collapsed?: boolean;
  onNavigate?: () => void;
}

function hasActiveDescendant(route: AppRouteRecord, pathname: string): boolean {
  if (route.path === pathname) return true;
  return Boolean(route.children?.some((child) => hasActiveDescendant(child, pathname)));
}

export function SidebarMenu({ routes, collapsed = false, onNavigate }: SidebarMenuProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [openKeys, setOpenKeys] = useState<Record<string, boolean>>({});

  const toggleGroup = (path: string) => {
    setOpenKeys((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const handleSelect = (route: AppRouteRecord) => {
    if (route.meta.isLink && !route.meta.isIframe) {
      window.open(route.meta.isLink, '_blank', 'noopener,noreferrer');
      return;
    }
    navigate(route.path);
    onNavigate?.();
  };

  const renderNodes = (nodes: AppRouteRecord[], depth = 0) =>
    nodes.map((node) => {
      const title = t(node.meta.title || node.name);
      const hasChildren = Boolean(node.children?.length);
      const isActive = location.pathname === node.path;
      const isAncestorActive = hasActiveDescendant(node, location.pathname);
      const isExpanded = openKeys[node.path] ?? isAncestorActive;

      if (hasChildren) {
        if (collapsed && depth === 0) {
          const firstTarget = node.children?.[0];
          return (
            <Tooltip key={node.path}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    onClick={() => firstTarget && handleSelect(firstTarget)}
                    className={cn(
                      'flex h-9 w-full items-center justify-center rounded-lg text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground',
                      isAncestorActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
                    )}
                  />
                }
              >
                <AppIcon name={node.meta.icon} routePath={node.path} title={title} />
              </TooltipTrigger>
              <TooltipContent side="right">{title}</TooltipContent>
            </Tooltip>
          );
        }

        return (
          <div key={node.path} className="space-y-0.5">
            <button
              type="button"
              onClick={() => toggleGroup(node.path)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-2.5 text-left transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                depth === 0 ? 'h-9 text-sm font-medium' : 'h-8 text-[13px] font-medium',
                isAncestorActive ? 'text-sidebar-foreground' : 'text-sidebar-foreground/75'
              )}
            >
              <AppIcon
                name={node.meta.icon}
                routePath={node.path}
                title={title}
                className={cn(
                  'size-4 shrink-0',
                  isAncestorActive ? 'text-sidebar-foreground' : 'text-sidebar-foreground/65'
                )}
              />
              <span className="flex-1 truncate">{title}</span>
              {isExpanded ? (
                <ChevronDown className="size-3.5 shrink-0 opacity-60 transition-transform" />
              ) : (
                <ChevronRight className="size-3.5 shrink-0 opacity-60 transition-transform" />
              )}
            </button>

            {isExpanded && (
              <div
                data-slot="sidebar-menu-sub"
                className="ml-[17px] flex min-w-0 flex-col gap-0.5 border-l border-sidebar-border py-0.5 pl-2.5"
              >
                {renderNodes(node.children!, depth + 1)}
              </div>
            )}
          </div>
        );
      }

      if (collapsed && depth === 0) {
        return (
          <Tooltip key={node.path}>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={() => handleSelect(node)}
                  className={cn(
                    'flex h-9 w-full items-center justify-center rounded-lg text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground',
                    isActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
                  )}
                />
              }
            >
              <AppIcon name={node.meta.icon} routePath={node.path} title={title} />
            </TooltipTrigger>
            <TooltipContent side="right">{title}</TooltipContent>
          </Tooltip>
        );
      }

      return (
        <button
          key={node.path}
          type="button"
          onClick={() => handleSelect(node)}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-lg px-2.5 text-left transition-colors',
            depth === 0 ? 'h-9 text-sm' : 'h-8 text-[13px]',
            isActive
              ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
              : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
          )}
        >
          <AppIcon
            name={node.meta.icon}
            routePath={node.path}
            title={title}
            className={cn(
              'shrink-0',
              depth === 0 ? 'size-4' : 'size-3.5',
              isActive ? 'text-sidebar-accent-foreground' : 'text-sidebar-foreground/65'
            )}
          />
          <span className="truncate">{title}</span>
        </button>
      );
    });

  return (
    <nav data-slot="sidebar-menu" className="space-y-1 px-2.5 py-2">
      {renderNodes(routes)}
    </nav>
  );
}
