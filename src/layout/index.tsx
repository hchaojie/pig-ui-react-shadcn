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

  return (
    <div
      data-layout={themeConfig.layout}
      className="flex h-screen w-screen overflow-hidden bg-background text-foreground"
    >
      {/* Defaults 布局：侧边栏通顶 */}
      {showLeftSidebar && themeConfig.layout === 'defaults' && (
        <aside
          className={cn(
            'flex h-full shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200',
            themeConfig.isCollapse ? 'w-16' : 'w-56'
          )}
        >
          {themeConfig.isShowLogo && (
            <div className="flex h-[50px] items-center justify-center gap-2 border-b border-border px-3 font-bold">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs text-primary-foreground">
                P
              </span>
              {!themeConfig.isCollapse && <span className="truncate text-sm">{siteTitle}</span>}
            </div>
          )}
          <ScrollArea className="flex-1">
            <SidebarMenu routes={sidebarRoutes} collapsed={themeConfig.isCollapse} />
          </ScrollArea>
        </aside>
      )}

      {/* Columns 分栏布局 */}
      {showColumnsAside && <ColumnsAside />}

      {/* 右侧主框架 */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {!isContentFullscreen && (
          <Header
            isMobile={isMobile}
            onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
            onOpenCommand={() => setCommandOpen(true)}
          />
        )}

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Classic 布局：Header 下方左侧边栏 */}
          {showLeftSidebar && themeConfig.layout === 'classic' && (
            <aside
              className={cn(
                'flex h-full shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200',
                themeConfig.isCollapse ? 'w-16' : 'w-56'
              )}
            >
              <ScrollArea className="flex-1">
                <SidebarMenu routes={sidebarRoutes} collapsed={themeConfig.isCollapse} />
              </ScrollArea>
            </aside>
          )}

          {/* 工作区主内容列 */}
          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            {showTagsView && <TagsView />}
            <KeepAliveOutlet />
            {themeConfig.isFooter && !isContentFullscreen && (
              <footer className="flex h-8 shrink-0 items-center justify-center border-t border-border bg-card/50 px-4 text-xs text-muted-foreground">
                {themeConfig.footerAuthor}
              </footer>
            )}
          </main>
        </div>
      </div>

      {/* 移动端 <1000px 抽屉菜单 */}
      <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
        <SheetContent side="left" className="w-64 gap-0 p-0">
          <SheetHeader className="border-b px-4 py-3">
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
