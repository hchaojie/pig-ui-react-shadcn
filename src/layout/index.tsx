import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { CheckToken } from '@/components/business/CheckToken';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ColumnsAside } from '@/layout/components/ColumnsAside';
import { CommandSearch } from '@/layout/components/CommandSearch';
import { Header } from '@/layout/components/Header';
import { KeepAliveOutlet } from '@/layout/components/KeepAliveOutlet';
import { LockScreen } from '@/layout/components/LockScreen';
import { SettingsSheet } from '@/layout/components/SettingsSheet';
import { SidebarMenu } from '@/layout/components/SidebarMenu';
import { TagsView } from '@/layout/components/TagsView';
import { Watermark } from '@/layout/components/Watermark';
import { findTopLevelParent } from '@/router/routeTransform';
import { useRoutesListStore } from '@/stores/routesList';
import { useSiteConfigStore } from '@/stores/siteConfig';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useWorkspaceTabsStore } from '@/stores/workspaceTabs';
import { cn } from '@/lib/utils';

const MOBILE_BREAKPOINT = 1000;

export default function Layout() {
  const location = useLocation();
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const siteTitle = useSiteConfigStore((s) => s.siteConfig.title);
  const routesList = useRoutesListStore((s) => s.routesList);
  const flatRoutes = useRoutesListStore((s) => s.flatRoutes);
  const viewportWidth = useRoutesListStore((s) => s.viewportWidth);
  const setViewportWidth = useRoutesListStore((s) => s.setViewportWidth);
  const restoreTabs = useWorkspaceTabsStore((s) => s.restore);
  const isContentFullscreen = useWorkspaceTabsStore((s) => s.isFullscreen);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [setViewportWidth]);

  useEffect(() => {
    if (flatRoutes.length > 0) {
      restoreTabs(flatRoutes);
    }
  }, [flatRoutes, restoreTabs]);

  const isMobile = viewportWidth < MOBILE_BREAKPOINT;
  const isHome = location.pathname === '/home';

  // Classic 布局在首页隐藏 Aside 与 TagsView（严格对齐原版 pig-ui 规则）
  const hideClassicHomeChrome = themeConfig.layout === 'classic' && isHome;

  const sidebarRoutes = useMemo(() => {
    if (themeConfig.layout === 'classic' && themeConfig.isClassicSplitMenu) {
      const top = findTopLevelParent(routesList, location.pathname);
      return top?.children?.length ? top.children : [];
    }
    return routesList;
  }, [themeConfig.layout, themeConfig.isClassicSplitMenu, routesList, location.pathname]);

  const showLeftSidebar =
    !isMobile &&
    !isContentFullscreen &&
    !hideClassicHomeChrome &&
    (themeConfig.layout === 'defaults' ||
      (themeConfig.layout === 'classic' && sidebarRoutes.length > 0));

  const showColumnsAside =
    !isMobile && !isContentFullscreen && themeConfig.layout === 'columns';

  const showTagsView = themeConfig.isTagsview && !hideClassicHomeChrome;

  // Defaults / Columns 采用 shadcn Inset 悬浮卡片结构（Header + Main 整体悬浮于 bg-sidebar 画布上）
  const isInsetShell =
    !isMobile &&
    !isContentFullscreen &&
    (themeConfig.layout === 'defaults' || themeConfig.layout === 'columns');

  return (
    <div
      data-layout={themeConfig.layout}
      className="flex h-screen w-screen overflow-hidden bg-sidebar text-foreground"
    >
      {/* Defaults 布局：无硬分割线的通顶侧边栏，背景与外层画布完全一致 */}
      {showLeftSidebar && themeConfig.layout === 'defaults' && (
        <aside
          data-slot="app-sidebar"
          className={cn(
            'flex h-full shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-200',
            themeConfig.isCollapse ? 'w-16' : 'w-60'
          )}
        >
          {themeConfig.isShowLogo && (
            <div
              className={cn(
                'flex h-14 items-center gap-2.5 px-4 pt-1',
                themeConfig.isCollapse && 'justify-center px-2'
              )}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-xs">
                P
              </span>
              {!themeConfig.isCollapse && (
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold leading-tight tracking-tight">
                    {siteTitle}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    Enterprise RBAC
                  </div>
                </div>
              )}
            </div>
          )}
          <ScrollArea className="flex-1">
            <SidebarMenu routes={sidebarRoutes} collapsed={themeConfig.isCollapse} />
          </ScrollArea>
        </aside>
      )}

      {/* Columns 分栏布局 */}
      {showColumnsAside && <ColumnsAside />}

      {/* 右侧主框架（Defaults/Columns 下呈现为带 margin、圆角与阴影的悬浮主卡片） */}
      <div
        data-slot="sidebar-inset"
        className={cn(
          'flex min-w-0 flex-1 flex-col overflow-hidden',
          isInsetShell
            ? 'm-2 ml-0 rounded-xl border border-border/70 bg-background shadow-sm'
            : 'bg-sidebar'
        )}
      >
        {!isContentFullscreen && (
          <Header
            isMobile={isMobile}
            inset={isInsetShell}
            onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
            onOpenCommand={() => setCommandOpen(true)}
          />
        )}

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Classic 布局：Header 下方左侧边栏（背景与页面画布一致） */}
          {showLeftSidebar && themeConfig.layout === 'classic' && (
            <aside
              data-slot="app-sidebar"
              className={cn(
                'flex h-full shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-200',
                themeConfig.isCollapse ? 'w-16' : 'w-60'
              )}
            >
              <ScrollArea className="flex-1">
                <SidebarMenu routes={sidebarRoutes} collapsed={themeConfig.isCollapse} />
              </ScrollArea>
            </aside>
          )}

          {/* 工作区主内容列 */}
          <main
            className={cn(
              'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
              !isInsetShell &&
                !isContentFullscreen &&
                'bg-background md:m-2 md:rounded-xl md:border md:border-border/70 md:shadow-sm',
              !isInsetShell && showLeftSidebar && 'md:ml-0'
            )}
          >
            {showTagsView && <TagsView />}
            <KeepAliveOutlet />
            {themeConfig.isFooter && !isContentFullscreen && (
              <footer className="flex h-8 shrink-0 items-center justify-center border-t border-border/60 bg-background/80 px-4 text-xs text-muted-foreground">
                {themeConfig.footerAuthor}
              </footer>
            )}
          </main>
        </div>
      </div>

      {/* 移动端 <1000px 抽屉菜单 */}
      <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
        <SheetContent side="left" className="w-64 gap-0 bg-sidebar p-0 text-sidebar-foreground">
          <SheetHeader className="px-4 py-3">
            <SheetTitle>{siteTitle}</SheetTitle>
          </SheetHeader>
          <ScrollArea className="flex-1">
            <SidebarMenu routes={routesList} onNavigate={() => setMobileDrawerOpen(false)} />
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <SettingsSheet />
      <CommandSearch open={commandOpen} onOpenChange={setCommandOpen} />
      <LockScreen />
      <Watermark />
      <CheckToken />
    </div>
  );
}
