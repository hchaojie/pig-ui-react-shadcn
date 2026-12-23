import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { useThemeConfigStore } from '@/stores/themeConfig';

function Toaster(props: ToasterProps) {
  const isDark = useThemeConfigStore((s) => s.themeConfig.isDark);
  return (
    <Sonner
      theme={isDark ? 'dark' : 'light'}
      position="top-right"
      richColors
      closeButton
      {...props}
    />
  );
}

export { Toaster };
