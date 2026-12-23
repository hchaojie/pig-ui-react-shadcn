import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { AppIcon } from '@/components/business/AppIcon';
import { BrandLogo } from '@/components/business/BrandLogo';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { SidebarMenu } from '@/layout/components/SidebarMenu';
import { findTopLevelParent } from '@/router/routeTransform';
import { useRoutesListStore } from '@/stores/routesList';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { cn } from '@/lib/utils';

export function ColumnsAside() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const routesList = useRoutesListStore((s) => s.routesList);
  const hoveredColumnPath = useRoutesListStore((s) => s.hoveredColumnPath);
  const setColumnsHover = useRoutesListStore((s) => s.setColumnsHover);
  const clearColumnsHover = useRoutesListStore((s) => s.clearColumnsHover);
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);

  const activeTop = findTopLevelParent(routesList, location.pathname) ?? routesList[0];
  const displayTop =
    (themeConfig.isColumnsMenuHoverPreload && hoveredColumnPath
      ? routesList.find((r) => r.path === hoveredColumnPath)
      : undefined) ?? activeTop;

  const subRoutes = displayTop?.children ?? [];
  const hasSecondary = subRoutes.length > 0 && !themeConfig.isCollapse;

  return (
    <div className="flex h-full shrink-0" onMouseLeave={clearColumnsHover}>
      {/* 一级极简图标导航栏（无文字、自适应浅/暗主题背景、选中圆形背景高亮 + Tooltip 提示） */}
      <aside
        data-slot="columns-primary-rail"
        className={cn(
          'flex h-full w-[60px] shrink-0 flex-col bg-sidebar text-sidebar-foreground',
          hasSecondary && 'border-r border-sidebar-border/70'
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-center">
          <button
            type="button"
            aria-label={themeConfig.globalTitle || 'STELLAR ADMIN'}
            onClick={() => navigate('/home')}
            className="inline-flex items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandLogo size="md" className="size-9 rounded-full" />
          </button>
        </div>
        <ScrollArea className="flex-1">
          <nav
            aria-label="Primary Navigation"
            className="flex flex-col items-center gap-2 px-2 py-2"
          >
            {routesList.map((route) => {
              const isSelected = displayTop?.path === route.path;
              const title = t(route.meta.title || route.name);
              return (
                <Tooltip key={route.path}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        aria-label={title}
                        aria-current={isSelected ? 'page' : undefined}
                        data-active={isSelected ? 'true' : undefined}
                        onMouseEnter={() =>
                          themeConfig.isColumnsMenuHoverPreload &&
                          setColumnsHover({ columnsMenuHover: true, hoveredColumnPath: route.path })
                        }
                        onClick={() => {
                          const target = route.children?.[0]?.path ?? route.path;
                          navigate(target);
                        }}
                        className={cn(
                          'flex size-10 items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          themeConfig.columnsAsideStyle === 'columns-card'
                            ? 'rounded-xl'
                            : 'rounded-full',
                          isSelected
                            ? 'bg-primary/15 text-primary dark:bg-primary/20'
                            : 'text-sidebar-foreground/65 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground'
                        )}
                      />
                    }
                  >
                    <AppIcon
                      name={route.meta.icon}
                      routePath={route.path}
                      title={title}
                      className="size-[19px]"
                    />
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={10}>
                    {title}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </nav>
        </ScrollArea>
      </aside>

      {/* 二级侧边栏（无子节点时平滑收起至 0px，背景与画布一致） */}
      <aside
        data-slot="columns-secondary-rail"
        className={cn(
          'flex h-full flex-col overflow-hidden bg-sidebar text-sidebar-foreground transition-[width] duration-200',
          hasSecondary ? 'w-52' : 'w-0'
        )}
      >
        {hasSecondary && (
          <>
            <div className="flex h-14 shrink-0 items-center px-4 text-sm font-semibold">
              {t(displayTop?.meta.title || displayTop?.name || '')}
            </div>
            <ScrollArea className="flex-1">
              <SidebarMenu routes={subRoutes} />
            </ScrollArea>
          </>
        )}
      </aside>
    </div>
  );
}
