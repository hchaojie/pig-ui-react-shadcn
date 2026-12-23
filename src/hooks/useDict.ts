import { useEffect } from 'react';
import { fetchDictItemsByType } from '@/api/admin/dict';
import { FALLBACK_DICTS, useDictStore, type DictItem } from '@/stores/dict';
import { Session } from '@/utils/storage';

export function useDict(type: string): DictItem[] {
  const items = useDictStore((s) => s.dictMap[type]);
  const setDict = useDictStore((s) => s.setDict);

  useEffect(() => {
    if (!type || Session.getToken() === 'demo-access-token') return;
    if (items && items.length > 0 && !FALLBACK_DICTS[type]) return;

    let cancelled = false;
    void fetchDictItemsByType(type)
      .then((res) => {
        if (cancelled || !Array.isArray(res?.data)) return;
        const mapped: DictItem[] = res.data.map((d: any) => ({
          label: String(d.label ?? d.itemText ?? ''),
          value: String(d.value ?? d.itemValue ?? ''),
          colorType: d.colorType,
          description: d.description,
        }));
        if (mapped.length > 0) setDict(type, mapped);
      })
      .catch(() => {
        // fallback to cached/default dict silently
      });

    return () => {
      cancelled = true;
    };
  }, [type, items, setDict]);

  return items ?? FALLBACK_DICTS[type] ?? [];
}
