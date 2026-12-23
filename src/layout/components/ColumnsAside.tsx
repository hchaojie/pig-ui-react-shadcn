import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { AppIcon } from '@/components/business/AppIcon';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarMenu } from '@/layout/components/SidebarMenu';
import { findTopLevelParent } from '@/router/routeTransform';
import { useRoutesListStore } from '@/stores/routesList';
import { useSiteConfigStore } from '@/stores/siteConfig';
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
  const siteTitle = useSiteConfigStore((s) => s.siteConfig.title);

  const activeTop = findTopLevelParent(routesList, location.pathname) ?? routesList[0];
  const displayTop =
    (themeConfig.isColumnsMenuHoverPreload && hoveredColumnPath
      ? routesList.find((r) => r.path === hoveredColumnPath)
      : undefined) ?? activeTop;

  const subRoutes = displayTop?.children ?? [];
  const hasSecondary = subRoutes.length > 0 && !themeConfig.isCollapse;

  return (
    <div className="flex h-full shrink-0" onMouseLeave={clearColumnsHover}>
      {/* 70px 主图标分栏 */}
      <aside
        className="flex h-full w-[70px] shrink-0 flex-col border-r border-border"
        style={{
          backgroundColor: 'var(--next-bg-columnsMenuBar)',
          color: 'var(--next-bg-columnsMenuBarColor)',
        }}
      >
        <div className="flex h-[50px] items-center justify-center border-b border-white/10 text-xs font-bold">
          {siteTitle.slice(0, 3)}
        </div>
        <ScrollArea className="flex-1">
          <div className="flex flex-col items-center gap-1.5 p-1.5">
            {routesList.map((route) => {
              const isSelected = displayTop?.path === route.path;
              const title = t(route.meta.title || route.name);
              return (
                <button
                  key={route.path}
                  type="button"
                  onMouseEnter={() =>
                    themeConfig.isColumnsMenuHoverPreload &&
                    setColumnsHover({ columnsMenuHover: true, hoveredColumnPath: route.path })
                  }
                  onClick={() => {
                    const target = route.children?.[0]?.path ?? route.path;
                    navigate(target);
                  }}
                  className={cn(
                    'flex w-full flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] transition-colors hover:bg-white/10',
                    themeConfig.columnsAsideStyle === 'columns-round' ? 'rounded-lg' : 'rounded-sm',
                    isSelected && 'bg-primary text-primary-foreground'
                  )}
                >
                  <AppIcon name={route.meta.icon} className="size-4" />
                  <span className="w-full truncate text-center">{title}</span>
                </button>
              );
            })}
          </div>
        </ScrollArea>
      </aside>

      {/* 二级侧边栏（无子节点时平滑收起至 1px） */}
      <aside
        className={cn(
          'flex h-full flex-col overflow-hidden border-r border-border bg-card transition-[width] duration-200',
          hasSecondary ? 'w-52' : 'w-px'
        )}
      >
        {hasSecondary && (
          <>
            <div className="flex h-[50px] items-center border-b border-border px-4 text-sm font-semibold">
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
