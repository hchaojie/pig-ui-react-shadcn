import { useEffect } from 'react';
import { fetchPublicParam } from '@/api/admin/dict';
import { useParamStore } from '@/stores/param';
import { Session } from '@/utils/storage';

export function useParam(key: string, defaultValue = ''): string {
  const value = useParamStore((s) => s.params[key]);
  const setParam = useParamStore((s) => s.setParam);

  useEffect(() => {
    if (!key || value !== undefined || Session.getToken() === 'demo-access-token') return;
    let cancelled = false;
    void fetchPublicParam(key)
      .then((res) => {
        if (!cancelled && res?.data !== undefined) {
          setParam(key, String(res.data));
        }
      })
      .catch(() => {
        // ignore offline fallback
      });
    return () => {
      cancelled = true;
    };
  }, [key, value, setParam]);

  return value ?? defaultValue;
}
