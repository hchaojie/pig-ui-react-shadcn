import { useEffect } from 'react';
import { checkToken } from '@/api/login';
import { useUserInfoStore } from '@/stores/userInfo';
import { Session } from '@/utils/storage';

const CHECK_INTERVAL_MS = 60_000;

export function CheckToken() {
  const refreshToken = useUserInfoStore((s) => s.refreshToken);

  useEffect(() => {
    const token = Session.getToken();
    if (!token || token === 'demo-access-token') return;

    const timer = window.setInterval(async () => {
      const shouldStop = await checkToken(refreshToken);
      if (shouldStop) {
        window.clearInterval(timer);
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [refreshToken]);

  return null;
}
