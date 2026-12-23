import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { create } from 'zustand';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { ContextMenuAction, type AppRouteRecord, type WorkspaceTab } from '@/types/route';
import { Local, Session, STORAGE_KEYS } from '@/utils/storage';

export interface CachedPageEntry {
  key: number;
  path: string;
  iframe?: string;
}

export type DiscardConfirmFn = (dirtyPaths: string[]) => Promise<boolean>;

let discardConfirmHandler: DiscardConfirmFn = async () => true;

export function setDiscardConfirmHandler(handler: DiscardConfirmFn): void {
  discardConfirmHandler = handler;
}

const FAVORITE_STORAGE_KEY = 'tagsViewFavorites';

function loadSavedFavorites(): WorkspaceTab[] {
  if (typeof window === 'undefined') return [];
  const saved = Local.get<WorkspaceTab[]>(FAVORITE_STORAGE_KEY);
  return Array.isArray(saved) ? saved : [];
}

function loadSavedFullscreen(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(Session.get<boolean>(STORAGE_KEYS.TAGS_VIEW_FULLSCREEN));
}

function persistTabs(list: WorkspaceTab[]): void {
  if (typeof window === 'undefined') return;
  const { isCacheTagsView } = useThemeConfigStore.getState().themeConfig;
  if (isCacheTagsView) {
    Session.set(STORAGE_KEYS.TAGS_VIEW_LIST, list);
  } else {
    Session.remove(STORAGE_KEYS.TAGS_VIEW_LIST);
  }
}

interface WorkspaceTabsStore {
  list: WorkspaceTab[];
  pages: Record<string, CachedPageEntry>;
  drafts: string[];
  favoriteRoutes: WorkspaceTab[];
  isFullscreen: boolean;
  uncachedVersion: number;
  versionSeq: number;

  restore: (flatRoutes: AppRouteRecord[]) => void;
  activate: (
    fullPath: string,
    pathname: string,
    flatRoutes: AppRouteRecord[],
    query?: Record<string, string>
  ) => void;
  setDraft: (fullPath: string, dirty: boolean) => void;
  confirmDiscard: (paths?: string[]) => Promise<boolean>;
  refresh: (fullPath: string) => Promise<boolean>;
  close: (
    fullPath: string,
    currentFullPath: string,
    navigate?: (nextPath: string) => void
  ) => Promise<boolean>;
  closeAll: (
    keepFullPath: string | undefined,
    currentFullPath: string,
    navigate?: (nextPath: string) => void
  ) => Promise<boolean>;
  reorder: (oldIndex: number, newIndex: number) => void;
  setFullscreen: (enabled: boolean) => void;
  addFavorite: (tab: WorkspaceTab) => { ok: boolean; reason?: 'max' | 'exists' };
  removeFavorite: (path: string) => void;
  handleAction: (
    action: ContextMenuAction,
    tab: WorkspaceTab,
    currentFullPath: string,
    navigate?: (nextPath: string) => void
  ) => Promise<boolean>;
  reset: () => void;
}

export const useWorkspaceTabsStore = create<WorkspaceTabsStore>((set, get) => ({
  list: [],
  pages: {},
  drafts: [],
  favoriteRoutes: loadSavedFavorites(),
  isFullscreen: loadSavedFullscreen(),
  uncachedVersion: 0,
  versionSeq: 0,

  restore: (flatRoutes) => {
    const { isCacheTagsView } = useThemeConfigStore.getState().themeConfig;
    const restored: WorkspaceTab[] = [];

    if (isCacheTagsView && typeof window !== 'undefined') {
      const saved = Session.get<WorkspaceTab[]>(STORAGE_KEYS.TAGS_VIEW_LIST);
      if (Array.isArray(saved)) {
        for (const item of saved) {
          if (!item?.path || typeof item.path !== 'string') continue;
          const matched = flatRoutes.find((r) => r.path === item.path);
          if (!matched) continue;
          if (matched.meta.isLink && !matched.meta.isIframe) continue;
          restored.push({
            path: matched.path,
            fullPath: item.fullPath || matched.path,
            name: matched.name,
            meta: { ...matched.meta },
            query: item.query,
          });
        }
      }
    }

    const affixTabs: WorkspaceTab[] = flatRoutes
      .filter(
        (r) =>
          r.meta.isAffix &&
          !r.meta.isHide &&
          !restored.some((existing) => existing.path === r.path)
      )
      .map((r) => ({
        path: r.path,
        fullPath: r.path,
        name: r.name,
        meta: { ...r.meta },
      }));

    const finalList = [...affixTabs, ...restored];
    set({ list: finalList });
    persistTabs(finalList);
  },

  activate: (fullPath, pathname, flatRoutes, query) => {
    const matched = flatRoutes.find((r) => r.path === pathname);
    if (!matched) return;
    if (matched.meta.isLink && !matched.meta.isIframe) return;

    const { isShareTagsView } = useThemeConfigStore.getState().themeConfig;
    const shared = isShareTagsView || Boolean(matched.meta.isAffix);
    const state = get();
    const nextList = [...state.list];
    const nextPages = { ...state.pages };
    let nextDrafts = [...state.drafts];
    let versionSeq = state.versionSeq;

    const tab: WorkspaceTab = {
      path: matched.path,
      fullPath,
      name: matched.name,
      meta: { ...matched.meta },
      query,
    };

    const existingIdx = nextList.findIndex((entry) =>
      shared ? entry.path === matched.path : entry.fullPath === fullPath
    );

    if (existingIdx < 0) {
      nextList.push(tab);
    } else {
      const prev = nextList[existingIdx];
      if (prev.fullPath !== fullPath) {
        delete nextPages[prev.fullPath];
        nextDrafts = nextDrafts.filter((d) => d !== prev.fullPath);
      }
      nextList[existingIdx] = tab;
    }

    if (matched.meta.isKeepAlive === true && !nextPages[fullPath]) {
      versionSeq += 1;
      nextPages[fullPath] = {
        key: versionSeq,
        path: matched.path,
        iframe: matched.meta.isIframe ? matched.meta.isLink : undefined,
      };
    }

    set({ list: nextList, pages: nextPages, drafts: nextDrafts, versionSeq });
    persistTabs(nextList);
  },

  setDraft: (fullPath, dirty) => {
    const current = get().drafts;
    if (dirty) {
      if (!current.includes(fullPath)) {
        set({ drafts: [...current, fullPath] });
      }
    } else if (current.includes(fullPath)) {
      set({ drafts: current.filter((p) => p !== fullPath) });
    }
  },

  confirmDiscard: async (paths) => {
    const drafts = get().drafts;
    if (drafts.length === 0) return true;
    const affected = paths ? paths.filter((p) => drafts.includes(p)) : drafts;
    if (affected.length === 0) return true;
    return discardConfirmHandler(affected);
  },

  refresh: async (fullPath) => {
    if (!(await get().confirmDiscard([fullPath]))) return false;
    const state = get();
    const nextDrafts = state.drafts.filter((p) => p !== fullPath);
    const nextPages = { ...state.pages };
    let versionSeq = state.versionSeq;
    let uncachedVersion = state.uncachedVersion;

    if (nextPages[fullPath]) {
      versionSeq += 1;
      nextPages[fullPath] = { ...nextPages[fullPath], key: versionSeq };
    } else {
      uncachedVersion += 1;
    }

    set({ pages: nextPages, drafts: nextDrafts, versionSeq, uncachedVersion });
    return true;
  },

  close: async (fullPath, currentFullPath, navigate) => {
    const state = get();
    const index = state.list.findIndex((t) => t.fullPath === fullPath && !t.meta.isAffix);
    if (index < 0) return false;

    if (!(await state.confirmDiscard([fullPath]))) return false;

    const nextTab = state.list[index + 1] ?? state.list[index - 1];
    const nextList = state.list.filter((t) => t.fullPath !== fullPath);
    const nextPages = { ...state.pages };
    delete nextPages[fullPath];
    const nextDrafts = state.drafts.filter((p) => p !== fullPath);

    set({ list: nextList, pages: nextPages, drafts: nextDrafts });
    persistTabs(nextList);

    if (fullPath === currentFullPath && nextTab && navigate) {
      navigate(nextTab.fullPath);
    }
    return true;
  },

  closeAll: async (keepFullPath, currentFullPath, navigate) => {
    const state = get();
    const fixedPaths = new Set(state.list.filter((t) => t.meta.isAffix).map((t) => t.fullPath));
    const toClose = new Set<string>([
      ...state.list.map((t) => t.fullPath),
      ...Object.keys(state.pages),
      ...state.drafts,
    ]);

    for (const fixed of fixedPaths) toClose.delete(fixed);
    if (keepFullPath) toClose.delete(keepFullPath);

    const closingList = [...toClose];
    if (closingList.length === 0) return true;
    if (!(await state.confirmDiscard(closingList))) return false;

    const nextList = state.list.filter((t) => !toClose.has(t.fullPath));
    const nextPages = { ...state.pages };
    for (const p of closingList) delete nextPages[p];
    const nextDrafts = state.drafts.filter((p) => !toClose.has(p));

    set({ list: nextList, pages: nextPages, drafts: nextDrafts });
    persistTabs(nextList);

    const targetPath = keepFullPath ?? nextList[0]?.fullPath ?? '/home';
    if (toClose.has(currentFullPath) && navigate) {
      navigate(targetPath);
    }
    return true;
  },

  reorder: (oldIndex, newIndex) => {
    if (oldIndex === newIndex) return;
    const list = [...get().list];
    if (oldIndex < 0 || newIndex < 0 || oldIndex >= list.length || newIndex >= list.length) return;
    const [moved] = list.splice(oldIndex, 1);
    list.splice(newIndex, 0, moved);
    set({ list });
    persistTabs(list);
  },

  setFullscreen: (enabled) => {
    Session.set(STORAGE_KEYS.TAGS_VIEW_FULLSCREEN, enabled);
    set({ isFullscreen: enabled });
  },

  addFavorite: (tab) => {
    const { quickLinkNum } = useThemeConfigStore.getState().themeConfig;
    const current = get().favoriteRoutes;
    if (current.some((f) => f.path === tab.path)) {
      return { ok: false, reason: 'exists' };
    }
    if (current.length >= quickLinkNum) {
      return { ok: false, reason: 'max' };
    }
    const next = [tab, ...current];
    set({ favoriteRoutes: next });
    Local.set(FAVORITE_STORAGE_KEY, next);
    return { ok: true };
  },

  removeFavorite: (path) => {
    const next = get().favoriteRoutes.filter((f) => f.path !== path);
    set({ favoriteRoutes: next });
    Local.set(FAVORITE_STORAGE_KEY, next);
  },

  handleAction: async (action, tab, currentFullPath, navigate) => {
    const state = get();
    switch (action) {
      case ContextMenuAction.Refresh:
        if (tab.fullPath !== currentFullPath && navigate) navigate(tab.fullPath);
        return state.refresh(tab.fullPath);
      case ContextMenuAction.CloseCurrent:
        return state.close(tab.fullPath, currentFullPath, navigate);
      case ContextMenuAction.CloseOthers:
        return state.closeAll(tab.fullPath, currentFullPath, navigate);
      case ContextMenuAction.CloseAll:
        return state.closeAll(undefined, currentFullPath, navigate);
      case ContextMenuAction.Fullscreen:
        if (tab.fullPath !== currentFullPath && navigate) navigate(tab.fullPath);
        state.setFullscreen(true);
        return true;
      case ContextMenuAction.Favorite:
        return state.addFavorite(tab).ok;
      default:
        return false;
    }
  },

  reset: () => {
    Session.remove(STORAGE_KEYS.TAGS_VIEW_LIST);
    Session.remove(STORAGE_KEYS.TAGS_VIEW_FULLSCREEN);
    set({
      list: [],
      pages: {},
      drafts: [],
      isFullscreen: false,
      uncachedVersion: 0,
    });
  },
}));

export function useTabDraft(dirty: boolean): void {
  const location = useLocation();
  const fullPath = `${location.pathname}${location.search}`;
  const setDraft = useWorkspaceTabsStore((s) => s.setDraft);

  useEffect(() => {
    setDraft(fullPath, dirty);
    return () => {
      setDraft(fullPath, false);
    };
  }, [dirty, fullPath, setDraft]);
}
