import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { LayoutGrid, Lock, Moon, Palette, Sun, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { AppIcon } from '@/components/business/AppIcon';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
import { useRoutesListStore } from '@/stores/routesList';
import { useThemeConfigStore, type LayoutMode } from '@/stores/themeConfig';
import { THEME_PRESETS } from '@/theme/theme-config';
import { Local } from '@/utils/storage';

export interface CommandSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LAYOUT_OPTIONS: Array<{ value: LayoutMode; labelKey: string }> = [
  { value: 'defaults', labelKey: 'layout.defaults' },
  { value: 'classic', labelKey: 'layout.classic' },
  { value: 'transverse', labelKey: 'layout.transverse' },
  { value: 'columns', labelKey: 'layout.columns' },
];

export function CommandSearch({ open, onOpenChange }: CommandSearchProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const flatRoutes = useRoutesListStore((s) => s.flatRoutes);
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const setThemeConfig = useThemeConfigStore((s) => s.setThemeConfig);
  const setThemePreset = useThemeConfigStore((s) => s.setThemePreset);
  const toggleDarkMode = useThemeConfigStore((s) => s.toggleDarkMode);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const navigableRoutes = flatRoutes.filter((r) => !r.meta.isHide && !r.redirect);

  const runAndClose = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title={t('nav.searchMenu')}>
      <CommandInput placeholder={t('nav.searchMenuPlaceholder')} />
      <CommandList>
        <CommandEmpty>{t('common.noData')}</CommandEmpty>

        <CommandGroup heading="菜单导航">
          {navigableRoutes.map((route) => {
            const title = t(route.meta.title || route.name);
            return (
              <CommandItem
                key={route.path}
                value={`${title} ${route.path}`}
                onSelect={() => runAndClose(() => navigate(route.path))}
              >
                <AppIcon name={route.meta.icon} routePath={route.path} title={title} className="text-muted-foreground" />
                <span>{title}</span>
                <CommandShortcut>{route.path}</CommandShortcut>
              </CommandItem>
            );
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="快捷主题与系统操作">
          <CommandItem onSelect={() => runAndClose(() => toggleDarkMode())}>
            {themeConfig.isDark ? <Sun /> : <Moon />}
            <span>{themeConfig.isDark ? '切换为浅色模式' : '切换为暗色模式'}</span>
          </CommandItem>

          {THEME_PRESETS.map((preset) => (
            <CommandItem
              key={preset.id}
              value={`theme preset ${preset.name} ${preset.labelZh}`}
              onSelect={() =>
                runAndClose(() => {
                  setThemePreset(preset.id);
                  toast.success(`已切换主题：${preset.labelZh}`);
                })
              }
            >
              <Palette />
              <span>切换预设主题：{preset.labelZh}</span>
            </CommandItem>
          ))}

          {LAYOUT_OPTIONS.map((item) => (
            <CommandItem
              key={item.value}
              value={`layout ${item.value} ${t(item.labelKey)}`}
              onSelect={() =>
                runAndClose(() => {
                  setThemeConfig({ layout: item.value });
                  toast.success(`已切换布局：${t(item.labelKey)}`);
                })
              }
            >
              <LayoutGrid />
              <span>切换布局：{t(item.labelKey)}</span>
            </CommandItem>
          ))}

          <CommandItem onSelect={() => runAndClose(() => setThemeConfig({ isLockScreen: true }))}>
            <Lock />
            <span>{t('nav.lockScreen')}</span>
          </CommandItem>

          <CommandItem
            onSelect={() =>
              runAndClose(() => {
                Local.clear();
                toast.success('已清除本地缓存');
              })
            }
          >
            <Trash2 />
            <span>清除本地缓存</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
