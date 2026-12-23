import { afterEach, describe, expect, it } from 'vitest';
import { resetRuntimeEnvOverrides, setRuntimeEnvOverrides } from '@/config/env';
import { adaptationUrl } from '@/utils/url';

describe('adaptationUrl microservice vs monolith routing', () => {
  afterEach(() => {
    resetRuntimeEnvOverrides();
  });

  it('keeps microservice paths intact when isMicro is true', () => {
    setRuntimeEnvOverrides({ isMicro: true });
    expect(adaptationUrl('/gen/table/page')).toBe('/gen/table/page');
    expect(adaptationUrl('/job/sys-job/page')).toBe('/job/sys-job/page');
  });

  it('rewrites first service segment to /admin when isMicro is false', () => {
    setRuntimeEnvOverrides({ isMicro: false });
    expect(adaptationUrl('/gen/table/page')).toBe('/admin/table/page');
    expect(adaptationUrl('/job/sys-job/page')).toBe('/admin/sys-job/page');
    expect(adaptationUrl('/health')).toBe('/health');
  });
});
