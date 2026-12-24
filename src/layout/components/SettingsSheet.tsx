import { Copy, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ColorPicker } from '@/components/ui/color-picker';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import {
  useThemeConfigStore,
  type LayoutMode,
  type TagsStyle,
  type ThemeConfig,
} from '@/stores/themeConfig';
import { THEME_PRESETS } from '@/theme/theme-config';
import { cn } from '@/lib/utils';

const LAYOUT_MODES: Array<{ value: LayoutMode; labelKey: string }> = [
  { value: 'defaults', labelKey: 'layout.defaults' },
  { value: 'classic', labelKey: 'layout.classic' },
  { value: 'transverse', labelKey: 'layout.transverse' },
  { value: 'columns', labelKey: 'layout.columns' },
];

const TAGS_STYLES: Array<{ value: TagsStyle; labelKey: string }> = [
  { value: 'tags-style-five', labelKey: 'settings.tagsStyleFive' },
  { value: 'tags-style-one', labelKey: 'settings.tagsStyleOne' },
  { value: 'tags-style-four', labelKey: 'settings.tagsStyleFour' },
  { value: 'tags-style-folder', labelKey: 'settings.tagsStyleFolder' },
];

export function SettingsSheet() {
  const { t } = useTranslation();
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const setThemeConfig = useThemeConfigStore((s) => s.setThemeConfig);
  const setThemePreset = useThemeConfigStore((s) => s.setThemePreset);
  const toggleDarkMode = useThemeConfigStore((s) => s.toggleDarkMode);
  const resetThemeConfig = useThemeConfigStore((s) => s.resetThemeConfig);

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(themeConfig, null, 2));
      toast.success(t('settings.copySuccess'));
    } catch {
      toast.error(t('settings.copyFailed'));
    }
  };

  return (
    <Sheet
      open={themeConfig.isDrawer}
      onOpenChange={(open) => setThemeConfig({ isDrawer: open })}
    >
      <SheetContent side="right" className="w-80 gap-0 p-0">
        <SheetHeader className="border-b px-4 py-3">
          <SheetTitle>{t('settings.title')}</SheetTitle>
          <SheetDescription>Tailwind v4 OKLCH + 4 套布局实时切换</SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 px-4 py-4">
          <div className="space-y-5">
            {/* 布局切换 */}
            <section className="space-y-2.5">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t('settings.layoutSwitch')}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LAYOUT_MODES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setThemeConfig({ layout: item.value })}
                    className={cn(
                      'flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-xs font-medium transition-colors',
                      themeConfig.layout === item.value
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:bg-muted/60'
                    )}
                  >
                    <div className="flex h-7 w-full overflow-hidden rounded border border-border/70 bg-background">
                      {item.value === 'columns' && (
                        <div className="w-2 border-r border-border/70 bg-primary/15" />
                      )}
                      {item.value !== 'transverse' && <div className="w-4 bg-muted" />}
                      <div className="flex flex-1 flex-col">
                        <div className="h-2 bg-primary/70" />
                        <div className="flex-1" />
                      </div>
                    </div>
                    <span>{t(item.labelKey)}</span>
                  </button>
                ))}
              </div>
            </section>

            <Separator />

            {/* 4 套 OKLCH 预设主题 */}
            <section className="space-y-2.5">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t('settings.themePresets')}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {THEME_PRESETS.map((preset) => (
                  <Button
                    key={preset.id}
                    variant={themeConfig.themePreset === preset.id ? 'default' : 'outline'}
                    size="sm"
                    className="justify-start gap-2"
                    onClick={(e) =>
                      setThemePreset(preset.id, { clientX: e.clientX, clientY: e.clientY })
                    }
                  >
                    <span
                      className="size-3 shrink-0 rounded-full border border-white/40"
                      style={{
                        backgroundColor: themeConfig.isDark
                          ? preset.swatchDark
                          : preset.swatchLight,
                      }}
                    />
                    <span className="truncate">{preset.labelZh}</span>
                  </Button>
                ))}
              </div>
            </section>

            <Separator />

            {/* 全局主题与主色 */}
            <section className="space-y-3">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t('settings.globalTheme')}
              </div>
              <div className="flex items-center justify-between">
                <Label>{t('controls.darkMode')}</Label>
                <Switch
                  checked={themeConfig.isDark}
                  onCheckedChange={() => toggleDarkMode()}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('controls.primaryColor')}</Label>
                <ColorPicker
                  value={themeConfig.primary}
                  onChange={(hex) => setThemeConfig({ primary: hex, useCustomPrimary: true })}
                />
              </div>
            </section>

            <Separator />

            {/* 界面开关 */}
            <section className="space-y-2.5">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t('settings.interfaceSettings')}
              </div>
              {[
                { key: 'isCollapse', label: t('settings.collapseMenu') },
                { key: 'isClassicSplitMenu', label: t('settings.classicSplitMenu') },
                { key: 'isColumnsMenuHoverPreload', label: t('settings.columnsHoverPreload') },
                { key: 'isShowLogo', label: t('settings.showLogo') },
                { key: 'isBreadcrumb', label: t('settings.showBreadcrumb') },
                { key: 'isTagsview', label: t('settings.showTagsView') },
                { key: 'isTagsviewIcon', label: t('settings.showTagsViewIcon') },
                { key: 'isShareTagsView', label: t('settings.shareTagsView') },
                { key: 'isWartermark', label: t('settings.watermark') },
                { key: 'isGrayscale', label: t('settings.grayscale') },
                { key: 'isInvert', label: t('settings.invert') },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between py-0.5">
                  <Label className="text-xs font-normal">{item.label}</Label>
                  <Switch
                    size="sm"
                    checked={Boolean(themeConfig[item.key as keyof ThemeConfig])}
                    onCheckedChange={(checked) =>
                      setThemeConfig({ [item.key]: checked } as Partial<ThemeConfig>)
                    }
                  />
                </div>
              ))}
            </section>

            <Separator />

            {/* TagsView 风格 */}
            <section className="space-y-2">
              <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t('settings.tagsStyle')}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {TAGS_STYLES.map((style) => (
                  <Button
                    key={style.value}
                    variant={themeConfig.tagsStyle === style.value ? 'secondary' : 'ghost'}
                    size="sm"
                    className="justify-start"
                    onClick={() => setThemeConfig({ tagsStyle: style.value })}
                  >
                    {t(style.labelKey)}
                  </Button>
                ))}
              </div>
            </section>
          </div>
        </ScrollArea>

        <SheetFooter className="flex-row gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={handleCopyConfig}>
            <Copy className="size-3.5" />
            {t('settings.copyConfig')}
          </Button>
          <Button variant="secondary" size="sm" className="flex-1" onClick={resetThemeConfig}>
            <RotateCcw className="size-3.5" />
            {t('controls.resetTheme')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
