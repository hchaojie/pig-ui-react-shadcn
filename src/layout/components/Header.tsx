import { useState } from 'react';
import {
  Bell,
  Globe,
  Lock,
  LogOut,
  Maximize,
  Menu as MenuIcon,
  Minimize,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sun,
  User,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { AppIcon } from '@/components/business/AppIcon';
import { BrandLogo } from '@/components/business/BrandLogo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import i18n from '@/i18n';
import { buildBreadcrumbTrail, findTopLevelParent } from '@/router/routeTransform';
import { useMsgStore } from '@/stores/msg';
import { useRoutesListStore } from '@/stores/routesList';
import { useSiteConfigStore } from '@/stores/siteConfig';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useUserInfoStore } from '@/stores/userInfo';
import { useWorkspaceTabsStore } from '@/stores/workspaceTabs';
import { cn } from '@/lib/utils';

export interface HeaderProps {
  isMobile: boolean;
  inset?: boolean;
  onOpenMobileDrawer: () => void;
  onOpenCommand: () => void;
}

export function Header({ isMobile, inset = false, onOpenMobileDrawer, onOpenCommand }: HeaderProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const setThemeConfig = useThemeConfigStore((s) => s.setThemeConfig);
  const toggleDarkMode = useThemeConfigStore((s) => s.toggleDarkMode);
  const siteConfig = useSiteConfigStore((s) => s.siteConfig);
  const routesList = useRoutesListStore((s) => s.routesList);
  const resetRoutes = useRoutesListStore((s) => s.resetRoutes);
  const userInfos = useUserInfoStore((s) => s.userInfos);
  const logout = useUserInfoStore((s) => s.logout);
  const resetTabs = useWorkspaceTabsStore((s) => s.reset);
  const notices = useMsgStore((s) => s.notices);
  const markAllAsRead = useMsgStore((s) => s.markAllAsRead);

  const [browserFullscreen, setBrowserFullscreen] = useState(false);

  const unreadCount = notices.filter((n) => !n.read).length;
  const breadcrumbTrail = buildBreadcrumbTrail(routesList, location.pathname);
  const activeTop = findTopLevelParent(routesList, location.pathname);

  const isClassicSplit =
    !isMobile && themeConfig.layout === 'classic' && themeConfig.isClassicSplitMenu;
  const isTransverse = !isMobile && themeConfig.layout === 'transverse';
  const showHeaderBrand =
    isMobile || themeConfig.layout === 'classic' || themeConfig.layout === 'transverse';

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setBrowserFullscreen(true);
      } else {
        await document.exitFullscreen();
        setBrowserFullscreen(false);
      }
    } catch {
      // ignore fullscreen permission error
    }
  };

  const handleLogout = async () => {
    await logout();
    resetRoutes();
    resetTabs();
    navigate('/login', { replace: true });
  };

  const handleSwitchLanguage = (lng: 'zh-cn' | 'en') => {
    setThemeConfig({ globalI18n: lng });
    void i18n.changeLanguage(lng);
  };

  return (
    <header
      data-slot="app-header"
      className={cn(
        'flex h-[52px] shrink-0 items-center justify-between gap-2 px-4 text-foreground',
        inset
          ? 'border-b border-border/60 bg-background/95'
          : 'bg-sidebar'
      )}
    >
      {/* 左侧区域：品牌 / 折叠按钮 / 面包屑 / 横向或经典一级导航 */}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {isMobile ? (
          <Button variant="ghost" size="icon-sm" onClick={onOpenMobileDrawer} aria-label="Menu">
            <MenuIcon className="size-4" />
          </Button>
        ) : (
          !isTransverse && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setThemeConfig({ isCollapse: !themeConfig.isCollapse })}
              aria-label="Toggle Sidebar"
            >
              {themeConfig.isCollapse ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </Button>
          )
        )}

        {showHeaderBrand && themeConfig.isShowLogo && (
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="mr-2 flex shrink-0 items-center gap-2 text-sm font-bold tracking-tight"
          >
            <BrandLogo size="sm" />
            <span className="hidden sm:inline">{siteConfig.title || t('app.title')}</span>
          </button>
        )}

        {/* 横向导航 / 经典分割一级导航 */}
        {(isClassicSplit || isTransverse) && (
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {routesList.map((route) => {
              const isSelected = activeTop?.path === route.path;
              const title = t(route.meta.title || route.name);
              const hasSub = Boolean(route.children?.length);

              if (isTransverse && hasSub) {
                return (
                  <DropdownMenu key={route.path}>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant={isSelected ? 'secondary' : 'ghost'}
                          size="sm"
                          className="gap-1.5"
                        />
                      }
                    >
                      <AppIcon name={route.meta.icon} routePath={route.path} title={title} className="size-3.5" />
                      {title}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {route.children!.map((child) => (
                        <DropdownMenuItem
                          key={child.path}
                          onClick={() => navigate(child.path)}
                        >
                          <AppIcon
                            name={child.meta.icon}
                            routePath={child.path}
                            title={t(child.meta.title || child.name)}
                          />
                          {t(child.meta.title || child.name)}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              }

              return (
                <Button
                  key={route.path}
                  variant={isSelected ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn('gap-1.5', isSelected && 'text-primary')}
                  onClick={() => navigate(route.children?.[0]?.path ?? route.path)}
                >
                  <AppIcon name={route.meta.icon} routePath={route.path} title={title} className="size-3.5" />
                  {title}
                </Button>
              );
            })}
          </nav>
        )}

        {/* 面包屑 */}
        {!isMobile && !isClassicSplit && !isTransverse && themeConfig.isBreadcrumb && (
          <>
            <Separator orientation="vertical" className="mx-1 hidden h-4 md:block" />
            <Breadcrumb className="hidden md:block">
              <BreadcrumbList>
                {breadcrumbTrail.map((item, idx) => (
                  <BreadcrumbItem key={item.path}>
                    {idx > 0 && <BreadcrumbSeparator />}
                    <BreadcrumbPage className={idx < breadcrumbTrail.length - 1 ? 'font-normal text-muted-foreground' : ''}>
                      {t(item.meta.title || item.name)}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </>
        )}
      </div>

      {/* 右侧工具区 */}
      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          className="hidden h-7 gap-2 px-2.5 text-xs text-muted-foreground sm:inline-flex"
          onClick={onOpenCommand}
        >
          <Search className="size-3.5" />
          <span>{t('nav.searchMenu')}</span>
          <kbd className="rounded bg-muted px-1 font-mono text-[10px]">Ctrl K</kbd>
        </Button>

        {siteConfig.darkModeEnable && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => toggleDarkMode({ clientX: e.clientX, clientY: e.clientY })}
            aria-label={t('controls.darkMode')}
          >
            {themeConfig.isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        )}

        {siteConfig.i18nEnable && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label={t('controls.language')} />}
            >
              <Globe className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleSwitchLanguage('zh-cn')}>
                简体中文 {themeConfig.globalI18n === 'zh-cn' ? '✓' : ''}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSwitchLanguage('en')}>
                English {themeConfig.globalI18n === 'en' ? '✓' : ''}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* 通知中心 */}
        <Popover>
          <PopoverTrigger
            render={
              <Button variant="ghost" size="icon-sm" className="relative" aria-label="Notifications" />
            }
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 size-2 rounded-full bg-destructive" />
            )}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80">
            <PopoverHeader className="flex-row items-center justify-between border-b pb-2">
              <PopoverTitle className="flex items-center gap-2">
                站内消息
                {unreadCount > 0 && <Badge variant="secondary">{unreadCount}</Badge>}
              </PopoverTitle>
              <Button variant="link" size="xs" onClick={markAllAsRead}>
                全部已读
              </Button>
            </PopoverHeader>
            <div className="max-h-64 space-y-2 overflow-y-auto pt-1">
              {notices.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'rounded-lg border border-border/70 p-2.5 text-xs',
                    !item.read && 'bg-primary/5'
                  )}
                >
                  <div className="font-medium text-foreground">{item.title}</div>
                  <p className="mt-1 line-clamp-2 text-muted-foreground">{item.content}</p>
                  <div className="mt-1 text-[10px] text-muted-foreground">{item.createTime}</div>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Button
          variant="ghost"
          size="icon-sm"
          className="hidden sm:inline-flex"
          onClick={() => void handleToggleFullscreen()}
          aria-label={t('nav.fullscreen')}
        >
          {browserFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setThemeConfig({ isDrawer: true })}
          aria-label={t('nav.layoutSettings')}
        >
          <Settings className="size-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="sm" className="ml-1 gap-2 px-1.5" />
            }
          >
            <Avatar size="sm">
              {userInfos.photo && <AvatarImage src={userInfos.photo} alt={userInfos.userName} />}
              <AvatarFallback>{(userInfos.userName || 'A').slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="hidden max-w-24 truncate text-xs font-medium sm:inline">
              {userInfos.userName || 'admin'}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{userInfos.userName || 'admin'}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/home')}>
                <AppIcon name="ele-HomeFilled" />
                {t('nav.home')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/personal')}>
                <User />
                {t('nav.personal')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setThemeConfig({ isLockScreen: true })}>
                <Lock />
                {t('nav.lockScreen')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => void handleLogout()}>
              <LogOut />
              {t('nav.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
