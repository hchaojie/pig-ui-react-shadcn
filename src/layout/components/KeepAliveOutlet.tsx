import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { useTranslation } from 'react-i18next';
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
import IframeView from '@/layout/components/IframeView';
import { useRoutesListStore } from '@/stores/routesList';
import { setDiscardConfirmHandler, useWorkspaceTabsStore } from '@/stores/workspaceTabs';

interface CachedNode {
  key: number;
  element: ReactNode;
  iframe?: string;
}

export function KeepAliveOutlet() {
  const { t } = useTranslation();
  const location = useLocation();
  const outlet = useOutlet();
  const flatRoutes = useRoutesListStore((s) => s.flatRoutes);

  const pages = useWorkspaceTabsStore((s) => s.pages);
  const drafts = useWorkspaceTabsStore((s) => s.drafts);
  const uncachedVersion = useWorkspaceTabsStore((s) => s.uncachedVersion);
  const activate = useWorkspaceTabsStore((s) => s.activate);

  const fullPath = `${location.pathname}${location.search}`;
  const cacheMapRef = useRef<Map<string, CachedNode>>(new Map());
  const pendingResolveRef = useRef<((confirmed: boolean) => void) | null>(null);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

  // 注册根级声明式脏表单丢弃确认对话框
  useEffect(() => {
    setDiscardConfirmHandler(
      () =>
        new Promise<boolean>((resolve) => {
          pendingResolveRef.current = resolve;
          setDiscardDialogOpen(true);
        })
    );
  }, []);

  // 浏览器刷新/关闭标签页时的脏草稿拦截
  useEffect(() => {
    if (drafts.length === 0) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [drafts.length]);

  // 路由变化时同步激活 WorkspaceTab
  useEffect(() => {
    if (flatRoutes.length === 0) return;
    const query = Object.fromEntries(new URLSearchParams(location.search).entries());
    activate(fullPath, location.pathname, flatRoutes, Object.keys(query).length ? query : undefined);
  }, [fullPath, location.pathname, location.search, flatRoutes, activate]);

  // 同步并清理 KeepAlive 缓存节点
  const activePageEntry = pages[fullPath];
  if (activePageEntry && outlet) {
    const existing = cacheMapRef.current.get(fullPath);
    if (!existing || existing.key !== activePageEntry.key) {
      cacheMapRef.current.set(fullPath, {
        key: activePageEntry.key,
        element: activePageEntry.iframe ? <IframeView src={activePageEntry.iframe} /> : outlet,
        iframe: activePageEntry.iframe,
      });
    }
  }

  for (const cachedPath of Array.from(cacheMapRef.current.keys())) {
    if (!pages[cachedPath]) {
      cacheMapRef.current.delete(cachedPath);
    }
  }

  const cachedEntries = Array.from(cacheMapRef.current.entries());

  const handleConfirmDiscard = (confirmed: boolean) => {
    setDiscardDialogOpen(false);
    pendingResolveRef.current?.(confirmed);
    pendingResolveRef.current = null;
  };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      {cachedEntries.map(([path, entry]) => {
        const isCurrent = path === fullPath;
        return (
          <div
            key={`${path}-${entry.key}`}
            className={isCurrent ? 'flex min-h-0 flex-1 flex-col overflow-hidden' : 'hidden'}
          >
            {entry.element}
          </div>
        );
      })}

      {!activePageEntry && (
        <div
          key={`${fullPath}-${uncachedVersion}`}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {outlet}
        </div>
      )}

      <AlertDialog
        open={discardDialogOpen}
        onOpenChange={(open) => {
          if (!open) handleConfirmDiscard(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('tagsView.unsaved')}</AlertDialogTitle>
            <AlertDialogDescription>{t('tagsView.discardDrafts')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => handleConfirmDiscard(false)}>
              {t('tagsView.keepEditing')}
            </AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => handleConfirmDiscard(true)}>
              {t('tagsView.discard')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
