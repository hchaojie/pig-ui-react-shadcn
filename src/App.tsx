import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Moon, Palette, RotateCcw, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PageContainer } from '@/components/layout/page-container';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ColorPicker } from '@/components/ui/color-picker';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import i18n, { ensureRemoteI18nLoaded } from '@/i18n';
import { useSiteConfigStore } from '@/stores/siteConfig';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { THEME_PRESETS } from '@/theme/theme-config';
import { setSessionExpiredHandler } from '@/utils/request';
import { Session } from '@/utils/storage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  const { t } = useTranslation();
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const setThemeConfig = useThemeConfigStore((s) => s.setThemeConfig);
  const setThemePreset = useThemeConfigStore((s) => s.setThemePreset);
  const toggleDarkMode = useThemeConfigStore((s) => s.toggleDarkMode);
  const resetThemeConfig = useThemeConfigStore((s) => s.resetThemeConfig);
  const hydrateDomFromStorage = useThemeConfigStore((s) => s.hydrateDomFromStorage);
  const siteConfig = useSiteConfigStore((s) => s.siteConfig);
  const [sessionExpiredOpen, setSessionExpiredOpen] = useState(false);

  useEffect(() => {
    hydrateDomFromStorage();
    void ensureRemoteI18nLoaded({ retry: 1 });
  }, [hydrateDomFromStorage]);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setSessionExpiredOpen(true);
    });
  }, []);

  const handleConfirmRelogin = () => {
    Session.clear();
    setSessionExpiredOpen(false);
    window.location.hash = '#/login';
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex h-full flex-col bg-background text-foreground">
          <PageContainer
            pageTitle={siteConfig.title || t('app.title')}
            pageDescription={t('app.subtitle')}
            pageHeaderAction={
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const next = themeConfig.globalI18n === 'zh-cn' ? 'en' : 'zh-cn';
                    setThemeConfig({ globalI18n: next });
                    void i18n.changeLanguage(next);
                  }}
                >
                  {themeConfig.globalI18n === 'zh-cn' ? 'EN' : '中文'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => toggleDarkMode({ clientX: e.clientX, clientY: e.clientY })}
                >
                  {themeConfig.isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                  {t('controls.darkMode')}
                </Button>
              </div>
            }
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="size-4 text-primary" />
                    {t('settings.themePresets')}
                  </CardTitle>
                  <CardDescription>
                    Tailwind CSS v4 + OKLCH + View Transitions API 圆形扩散换肤
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    {THEME_PRESETS.map((preset) => (
                      <Button
                        key={preset.id}
                        variant={themeConfig.themePreset === preset.id ? 'default' : 'outline'}
                        className="justify-start gap-2"
                        onClick={(e) => {
                          setThemePreset(preset.id, { clientX: e.clientX, clientY: e.clientY });
                          toast.success(`已切换主题：${preset.labelZh}`);
                        }}
                      >
                        <span
                          className="size-3 rounded-full border border-white/40"
                          style={{
                            backgroundColor: themeConfig.isDark ? preset.swatchDark : preset.swatchLight,
                          }}
                        />
                        {preset.labelZh}
                      </Button>
                    ))}
                  </div>

                  <div className="space-y-2 border-t pt-3">
                    <div className="text-xs font-medium text-muted-foreground">
                      {t('controls.primaryColor')}
                    </div>
                    <ColorPicker
                      value={themeConfig.primary}
                      onChange={(hex) => setThemeConfig({ primary: hex, useCustomPrimary: true })}
                    />
                  </div>

                  <Button variant="secondary" size="sm" onClick={resetThemeConfig}>
                    <RotateCcw className="size-3.5" />
                    {t('controls.resetTheme')}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Phase 1 底座就绪</CardTitle>
                  <CardDescription>
                    @base-ui/react + shadcn/ui v4 + Pig 协议基础设施
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Badge>React 19</Badge>
                  <Badge variant="secondary">@base-ui/react</Badge>
                  <Badge variant="success">Tailwind v4 OKLCH</Badge>
                  <Badge variant="info">AES / SM4</Badge>
                  <Badge variant="warning">Tri-layer Storage</Badge>
                  <Badge variant="outline">GitHub Actions CI</Badge>
                </CardContent>
              </Card>
            </div>
          </PageContainer>

          <AlertDialog open={sessionExpiredOpen} onOpenChange={setSessionExpiredOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('auth.sessionExpiredTitle')}</AlertDialogTitle>
                <AlertDialogDescription>{t('auth.sessionExpiredBody')}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmRelogin}>
                  {t('common.confirm')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
