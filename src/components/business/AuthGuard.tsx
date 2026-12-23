import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';

export interface AuthGuardProps {
  value?: string | string[];
  mode?: 'any' | 'all';
  fallback?: ReactNode;
  children: ReactNode;
}

export function AuthGuard({ value, mode = 'any', fallback = null, children }: AuthGuardProps) {
  const { hasAuth, hasAnyAuth, hasAllAuth } = useAuth();

  if (!value) return <>{children}</>;

  const allowed = Array.isArray(value)
    ? mode === 'all'
      ? hasAllAuth(value)
      : hasAnyAuth(value)
    : hasAuth(value);

  return allowed ? <>{children}</> : <>{fallback}</>;
}
