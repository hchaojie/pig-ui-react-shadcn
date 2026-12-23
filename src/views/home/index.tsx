import { useState } from 'react';
import {
  Activity,
  Bell,
  Calendar,
  CheckCheck,
  Shield,
  SlidersHorizontal,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppIcon } from '@/components/business/AppIcon';
import { PageContainer } from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { useMsgStore } from '@/stores/msg';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useUserInfoStore } from '@/stores/userInfo';
import { useWorkspaceTabsStore } from '@/stores/workspaceTabs';
import { Local } from '@/utils/storage';

const TRAFFIC_DATA = [
  { day: '周一', requests: 1420, users: 312 },
  { day: '周二', requests: 1890, users: 418 },
  { day: '周三', requests: 1650, users: 376 },
  { day: '周四', requests: 2240, users: 495 },
  { day: '周五', requests: 2680, users: 540 },
  { day: '周六', requests: 1380, users: 280 },
  { day: '周日', requests: 1520, users: 310 },
];

const MODULE_STATS = [
  { module: '用户', count: 148 },
  { module: '角色', count: 24 },
  { module: '菜单', count: 86 },
  { module: '字典', count: 62 },
  { module: '任务', count: 19 },
  { module: '代码生成', count: 43 },
];

const CHART_CONFIG: ChartConfig = {
  requests: { label: 'API 请求数', color: 'var(--chart-1)' },
  users: { label: '活跃用户', color: 'var(--chart-2)' },
  count: { label: '资源数', color: 'var(--chart-1)' },
};

const QUICK_LINKS = [
  { title: '用户管理', path: '/admin/system/user/index', icon: 'ele-User' },
  { title: '菜单管理', path: '/admin/system/menu/index', icon: 'ele-Menu' },
  { title: '角色管理', path: '/admin/system/role/index', icon: 'ele-UserFilled' },
  { title: '部门管理', path: '/admin/system/dept/index', icon: 'ele-OfficeBuilding' },
  { title: '字典管理', path: '/admin/dict/index', icon: 'ele-Collection' },
  { title: '代码生成', path: '/gen/table/index', icon: 'ele-Grid' },
];

interface WidgetVisibility {
  kpi: boolean;
  trafficChart: boolean;
  moduleChart: boolean;
  quickLinks: boolean;
  notices: boolean;
}

const DEFAULT_WIDGETS: WidgetVisibility = {
  kpi: true,
  trafficChart: true,
  moduleChart: true,
  quickLinks: true,
  notices: true,
};

export default function HomePage() {
  const navigate = useNavigate();
  const userInfos = useUserInfoStore((s) => s.userInfos);
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const favorites = useWorkspaceTabsStore((s) => s.favoriteRoutes);
  const notices = useMsgStore((s) => s.notices);
  const markAsRead = useMsgStore((s) => s.markAsRead);
  const markAllAsRead = useMsgStore((s) => s.markAllAsRead);

  const [widgets, setWidgets] = useState<WidgetVisibility>(
    () => Local.get<WidgetVisibility>('homeWidgets') ?? DEFAULT_WIDGETS
  );

  const toggleWidget = (key: keyof WidgetVisibility, val: boolean) => {
    const next = { ...widgets, [key]: val };
    setWidgets(next);
    Local.set('homeWidgets', next);
  };

  const today = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <PageContainer
      pageTitle={`早安，${userInfos.userName || 'admin'}`}
      pageDescription={`${today} · 布局：${themeConfig.layout} · 预设主题：${themeConfig.themePreset}`}
      pageHeaderAction={
        <Popover>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            <SlidersHorizontal className="size-3.5" />
            自定义看板
          </PopoverTrigger>
          <PopoverContent align="end" className="w-60">
            <PopoverHeader>
              <PopoverTitle>工作台小组件</PopoverTitle>
            </PopoverHeader>
            <div className="space-y-2 pt-1 text-xs">
              {[
                { key: 'kpi' as const, label: '核心指标卡片' },
                { key: 'trafficChart' as const, label: 'API 访问趋势图' },
                { key: 'moduleChart' as const, label: '系统资源分布图' },
                { key: 'quickLinks' as const, label: '快捷导航入口' },
                { key: 'notices' as const, label: '公告与站内消息' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <span>{item.label}</span>
                  <Switch
                    size="sm"
                    checked={widgets[item.key]}
                    onCheckedChange={(checked) => toggleWidget(item.key, checked)}
                  />
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      }
    >
      <div className="space-y-4">
        {/* 1. 核心 KPI 指标 */}
        {widgets.kpi && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: '活跃用户数', value: '1,284', delta: '+12.5%', icon: Users },
              { label: '今日接口调用', value: '48,920', delta: '+8.2%', icon: Activity },
              { label: '已授权权限码', value: String(userInfos.authBtnList.length || 24), delta: 'RBAC', icon: Shield },
              { label: '系统运行时长', value: '99.98%', delta: '健康', icon: TrendingUp },
            ].map((stat) => (
              <Card key={stat.label}>
                <CardHeader className="flex-row items-center justify-between pb-2">
                  <CardDescription>{stat.label}</CardDescription>
                  <stat.icon className="size-4 text-primary" />
                </CardHeader>
                <CardContent className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold tracking-tight">{stat.value}</span>
                  <Badge variant="success">{stat.delta}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 2. Recharts 可视化图表 */}
        {(widgets.trafficChart || widgets.moduleChart) && (
          <div className="grid gap-4 lg:grid-cols-7">
            {widgets.trafficChart && (
              <Card className={widgets.moduleChart ? 'lg:col-span-4' : 'lg:col-span-7'}>
                <CardHeader>
                  <CardTitle>近 7 日网关访问趋势</CardTitle>
                  <CardDescription>实时响应当前 OKLCH 主题色令牌</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={CHART_CONFIG}>
                    <AreaChart data={TRAFFIC_DATA} margin={{ left: -16, right: 8, top: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="day" className="text-muted-foreground" />
                      <YAxis className="text-muted-foreground" />
                      <RechartsTooltip />
                      <Area
                        type="monotone"
                        dataKey="requests"
                        stroke="var(--chart-1)"
                        fill="var(--chart-1)"
                        fillOpacity={0.18}
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="users"
                        stroke="var(--chart-2)"
                        fill="var(--chart-2)"
                        fillOpacity={0.16}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            )}

            {widgets.moduleChart && (
              <Card className={widgets.trafficChart ? 'lg:col-span-3' : 'lg:col-span-7'}>
                <CardHeader>
                  <CardTitle>核心模块资源统计</CardTitle>
                  <CardDescription>系统管理与代码生成分布</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={CHART_CONFIG}>
                    <BarChart data={MODULE_STATS} margin={{ left: -16, right: 8, top: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="module" />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="count" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* 3. 快捷入口 & 公告消息 */}
        {(widgets.quickLinks || widgets.notices) && (
          <div className="grid gap-4 lg:grid-cols-2">
            {widgets.quickLinks && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="size-4 text-primary" />
                    快捷工作入口
                  </CardTitle>
                  <CardDescription>
                    {favorites.length > 0 ? `已收藏 ${favorites.length} 个常用页签` : '常用 RBAC 模块直达'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {(favorites.length > 0
                    ? favorites.map((f) => ({
                        title: f.meta.title || f.name,
                        path: f.path,
                        icon: f.meta.icon,
                      }))
                    : QUICK_LINKS
                  ).map((item) => (
                    <Button
                      key={item.path}
                      variant="outline"
                      className="h-auto flex-col gap-1.5 py-3"
                      onClick={() => navigate(item.path)}
                    >
                      <AppIcon name={item.icon} className="size-4 text-primary" />
                      <span className="text-xs">{item.title}</span>
                    </Button>
                  ))}
                </CardContent>
              </Card>
            )}

            {widgets.notices && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="size-4 text-primary" />
                    系统公告与动态
                  </CardTitle>
                  <CardDescription>点击条目即可标记已读</CardDescription>
                  <CardAction>
                    <Button variant="ghost" size="xs" onClick={markAllAsRead}>
                      <CheckCheck className="size-3.5" />
                      全部已读
                    </Button>
                  </CardAction>
                </CardHeader>
                <CardContent className="space-y-2">
                  {notices.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markAsRead(n.id)}
                      className="flex w-full items-start justify-between gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:bg-muted/50"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium">{n.title}</span>
                          {!n.read && <Badge variant="info">未读</Badge>}
                        </div>
                        <p className="line-clamp-2 text-xs text-muted-foreground">{n.content}</p>
                      </div>
                      <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
                        <Calendar className="size-3" />
                        {n.createTime.slice(0, 10)}
                      </span>
                    </button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
