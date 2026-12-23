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
                      'flex h-10 w-full items-center justify-center rounded-lg text-sm transition-colors hover:bg-accent hover:text-accent-foreground',
                      isAncestorActive && 'bg-accent text-accent-foreground'
                    )}
                  />
                }
              >
                <AppIcon name={node.meta.icon} />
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
              style={{ paddingLeft: `${depth * 12 + 12}px` }}
              className={cn(
                'flex h-9 w-full items-center gap-2.5 rounded-lg pr-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground',
                isAncestorActive && 'text-foreground'
              )}
            >
              <AppIcon name={node.meta.icon} />
              <span className="flex-1 truncate">{title}</span>
              {isExpanded ? (
                <ChevronDown className="size-3.5 shrink-0 opacity-70" />
              ) : (
                <ChevronRight className="size-3.5 shrink-0 opacity-70" />
              )}
            </button>
            {isExpanded && <div className="space-y-0.5">{renderNodes(node.children!, depth + 1)}</div>}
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
                    'flex h-10 w-full items-center justify-center rounded-lg transition-colors hover:bg-accent hover:text-accent-foreground',
                    isActive && 'bg-primary/12 text-primary'
                  )}
                />
              }
            >
              <AppIcon name={node.meta.icon} />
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
          style={{ paddingLeft: `${depth * 12 + 12}px` }}
          className={cn(
            'flex h-9 w-full items-center gap-2.5 rounded-lg pr-3 text-left text-sm transition-colors hover:bg-muted/70 hover:text-foreground',
            isActive
              ? 'bg-primary/12 font-medium text-primary'
              : 'text-muted-foreground'
          )}
        >
          <AppIcon name={node.meta.icon} />
          <span className="truncate">{title}</span>
        </button>
      );
    });

  return <nav className="space-y-1 p-2">{renderNodes(routes)}</nav>;
}
