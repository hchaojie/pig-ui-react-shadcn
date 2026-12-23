import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiosAdapter } from 'axios';
import { resetRuntimeEnvOverrides, setRuntimeEnvOverrides } from '@/config/env';
import { encrypt } from '@/utils/apiCrypto';
import { CommonHeaderEnum, createHttpClient, setSessionExpiredHandler } from '@/utils/request';
import { Session, STORAGE_KEYS } from '@/utils/storage';

describe('Pig Axios HTTP client protocol', () => {
  beforeEach(() => {
    Session.clear();
    resetRuntimeEnvOverrides();
  });

  afterEach(() => {
    resetRuntimeEnvOverrides();
  });

  it('injects Bearer token, VERSION header, adaptationUrl and repeat array serialization', async () => {
    setRuntimeEnvOverrides({ isMicro: false, grayVersion: 'v2', apiEncEnabled: false });
    Session.set(STORAGE_KEYS.TOKEN, 'tok-abc');

    let capturedUrl = '';
    let capturedAuth = '';
    let capturedVersion = '';
    let serialized = '';

    const client = createHttpClient();
    const adapter: AxiosAdapter = async (config) => {
      capturedUrl = config.url ?? '';
      capturedAuth = String(config.headers?.get?.(CommonHeaderEnum.AUTHORIZATION) ?? '');
      capturedVersion = String(config.headers?.get?.(CommonHeaderEnum.VERSION) ?? '');
      const serializer = config.paramsSerializer as { serialize?: (p: any) => string } | undefined;
      serialized = serializer?.serialize ? serializer.serialize(config.params) : '';
      return {
        data: { code: 0, data: { ok: true } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const res: any = await client.get('/gen/table/list', {
      params: { ids: [1, 2] },
      adapter,
    });

    expect(res.data).toEqual({ ok: true });
    expect(capturedUrl).toBe('/admin/table/list');
    expect(capturedAuth).toBe('Bearer tok-abc');
    expect(capturedVersion).toBe('v2');
    expect(serialized).toBe('ids=1&ids=2');
  });

  it('rejects business code === 1 and decrypts encrypted payloads', async () => {
    setRuntimeEnvOverrides({ apiEncEnabled: true, pwdEncKey: 'thanks,pig4cloud', sm4EncKey: '' });
    const client = createHttpClient();

    const encrypted = encrypt({ code: 0, data: { secret: 'ok' } });
    const res: any = await client.get('/admin/demo', {
      adapter: async (config) => ({
        data: { encryption: encrypted },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }),
    });
    expect(res).toEqual({ code: 0, data: { secret: 'ok' } });

    await expect(
      client.get('/admin/fail', {
        adapter: async (config) => ({
          data: { code: 1, msg: '业务异常' },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }),
      })
    ).rejects.toEqual({ code: 1, msg: '业务异常' });
  });

  it('triggers 424 handler only when skipToken is absent, and maps 423 to demo notice', async () => {
    const expiredSpy = vi.fn();
    setSessionExpiredHandler(expiredSpy);
    const client = createHttpClient();

    await expect(
      client.get('/admin/public', {
        headers: { skipToken: true },
        adapter: async (config) => {
          throw { response: { status: 424, data: { msg: 'expired' } }, config };
        },
      })
    ).rejects.toEqual({ msg: 'expired' });
    expect(expiredSpy).not.toHaveBeenCalled();

    await expect(
      client.get('/admin/protected', {
        adapter: async (config) => {
          throw { response: { status: 424, data: { msg: 'expired' } }, config };
        },
      })
    ).rejects.toEqual({ msg: 'expired' });
    expect(expiredSpy).toHaveBeenCalledTimes(1);

    await expect(
      client.post('/admin/user', {}, {
        adapter: async (config) => {
          throw { response: { status: 423, data: {} }, config };
        },
      })
    ).rejects.toEqual({ msg: '演示环境，仅供预览' });
  });
});
