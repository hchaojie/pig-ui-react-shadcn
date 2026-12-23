import { create } from 'zustand';

interface ParamStore {
  params: Record<string, string>;
  getParam: (key: string) => string | undefined;
  setParam: (key: string, value: string) => void;
}

export const useParamStore = create<ParamStore>((set, get) => ({
  params: {},
  getParam: (key) => get().params[key],
  setParam: (key, value) =>
    set((state) => ({
      params: { ...state.params, [key]: value },
    })),
}));
