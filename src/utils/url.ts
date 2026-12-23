import { getRuntimeEnv } from '@/config/env';

/**
 * 自动适配单体与微服务架构的不同 URL 前缀：
 * - 微服务模式（VITE_IS_MICRO 为空或 'true'）：原样返回，如 /act/oa/task -> /act/oa/task
 * - 单体模式（VITE_IS_MICRO === 'false'）：将首段服务名统一重写为 /admin，如 /act/oa/task -> /admin/oa/task
 */
export function adaptationUrl(originUrl?: string, isMicroOverride?: boolean): string | undefined {
  if (!originUrl) return originUrl;
  const isMicro = isMicroOverride ?? getRuntimeEnv().isMicro;
  if (isMicro) {
    return originUrl;
  }
  const segments = originUrl.split('/');
  if (segments.length <= 2) {
    return originUrl;
  }
  return `/admin/${segments.slice(2).join('/')}`;
}
