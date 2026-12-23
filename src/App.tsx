import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ErrorBoundary } from '@/components/layout/error-boundary';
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
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ensureRemoteI18nLoaded } from '@/i18n';
import AppRouter from '@/router/AppRouter';
import { useRoutesListStore } from '@/stores/routesList';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useWorkspaceTabsStore } from '@/stores/workspaceTabs';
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
  const hydrateDomFromStorage = useThemeConfigStore((s) => s.hydrateDomFromStorage);
  const resetRoutes = useRoutesListStore((s) => s.resetRoutes);
  const resetTabs = useWorkspaceTabsStore((s) => s.reset);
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
    resetRoutes();
    resetTabs();
    setSessionExpiredOpen(false);
    window.location.hash = '#/login';
  };

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AppRouter />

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
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
