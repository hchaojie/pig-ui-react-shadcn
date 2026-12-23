import { create } from 'zustand';

export interface DictItem {
  label: string;
  value: string;
  colorType?: 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline';
  description?: string;
}

export const FALLBACK_DICTS: Record<string, DictItem[]> = {
  lock_flag: [
    { label: '有效', value: '0', colorType: 'success' },
    { label: '锁定', value: '9', colorType: 'destructive' },
  ],
  menu_type_dict: [
    { label: '菜单', value: '0', colorType: 'default' },
    { label: '按钮', value: '1', colorType: 'secondary' },
  ],
  job_status: [
    { label: '运行中', value: '2', colorType: 'success' },
    { label: '已暂停', value: '3', colorType: 'warning' },
    { label: '未发布', value: '1', colorType: 'secondary' },
  ],
  log_type: [
    { label: '正常', value: '0', colorType: 'success' },
    { label: '异常', value: '9', colorType: 'destructive' },
  ],
  ds_type: [
    { label: 'MySQL', value: 'mysql', colorType: 'info' },
    { label: 'PostgreSQL', value: 'pg', colorType: 'default' },
    { label: 'Oracle', value: 'oracle', colorType: 'warning' },
  ],
};

interface DictStore {
  dictMap: Record<string, DictItem[]>;
  getDict: (type: string) => DictItem[] | undefined;
  setDict: (type: string, items: DictItem[]) => void;
  removeDict: (type: string) => void;
  clear: () => void;
}

export const useDictStore = create<DictStore>((set, get) => ({
  dictMap: { ...FALLBACK_DICTS },
  getDict: (type) => get().dictMap[type],
  setDict: (type, items) =>
    set((state) => ({
      dictMap: { ...state.dictMap, [type]: items },
    })),
  removeDict: (type) =>
    set((state) => {
      const next = { ...state.dictMap };
      delete next[type];
      return { dictMap: next };
    }),
  clear: () => set({ dictMap: { ...FALLBACK_DICTS } }),
}));
