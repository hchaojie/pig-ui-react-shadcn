import { PageContainer } from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useUserInfoStore } from '@/stores/userInfo';

export default function HomePage() {
  const userName = useUserInfoStore((s) => s.userInfos.userName || 'admin');
  const layout = useThemeConfigStore((s) => s.themeConfig.layout);
  const preset = useThemeConfigStore((s) => s.themeConfig.themePreset);

  return (
    <PageContainer
      pageTitle={`欢迎回来，${userName}`}
      pageDescription={`当前布局：${layout} · 当前主题预设：${preset}`}
    >
      <Card>
        <CardHeader>
          <CardTitle>工作台概览</CardTitle>
          <CardDescription>4 套布局、多页签 KeepAlive、动态二级路由与命令面板已就绪</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          按 <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">Ctrl + K</kbd> 打开命令面板，或点击右上角设置按钮切换布局与 OKLCH 预设主题。
        </CardContent>
      </Card>
    </PageContainer>
  );
}
