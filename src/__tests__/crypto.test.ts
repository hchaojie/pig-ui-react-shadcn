import { afterEach, describe, expect, it } from 'vitest';
import { resetRuntimeEnvOverrides, setRuntimeEnvOverrides } from '@/config/env';
import { decrypt, encrypt, encryptRequestParams, wrapEncryption } from '@/utils/apiCrypto';
import { aesDecrypt, aesEncrypt, sm4Decrypt, sm4Encrypt } from '@/utils/crypto';
import { encryptPassword } from '@/utils/passwordCrypto';

const SM4_KEY = '0123456789abcdeffedcba9876543210';

describe('Pig AES-128-CFB & SM4 crypto compatibility', () => {
  afterEach(() => {
    resetRuntimeEnvOverrides();
  });

  it('round-trips AES-128-CFB/NoPadding with IV=Key', () => {
    const cipher = aesEncrypt('123456', 'thanks,pig4cloud');
    expect(cipher).toBeTruthy();
    expect(aesDecrypt(cipher, 'thanks,pig4cloud')).toBe('123456');
  });

  it('round-trips SM4 with 32-hex key', () => {
    const cipher = sm4Encrypt('pig-secret', SM4_KEY);
    expect(cipher).toBeTruthy();
    expect(sm4Decrypt(cipher, SM4_KEY)).toBe('pig-secret');
  });

  it('encryptPassword supports AES and SM4 modes and rejects invalid SM4 keys', () => {
    setRuntimeEnvOverrides({ pwdEncType: 'AES', pwdEncKey: 'thanks,pig4cloud' });
    const aesPwd = encryptPassword('admin123');
    expect(aesDecrypt(aesPwd, 'thanks,pig4cloud')).toBe('admin123');

    setRuntimeEnvOverrides({ pwdEncType: 'SM4', pwdEncKey: SM4_KEY });
    const sm4Pwd = encryptPassword('admin123');
    expect(sm4Decrypt(sm4Pwd, SM4_KEY)).toBe('admin123');

    setRuntimeEnvOverrides({ pwdEncType: 'SM4', pwdEncKey: 'short-key' });
    expect(() => encryptPassword('admin123')).toThrow(/32 hex/);
  });

  it('wraps and decrypts API payloads and GET params when apiEncEnabled is true', () => {
    setRuntimeEnvOverrides({ apiEncEnabled: true, pwdEncKey: 'thanks,pig4cloud', sm4EncKey: '' });
    const wrapped = wrapEncryption({ username: 'admin' }) as { encryption: string };
    expect(typeof wrapped.encryption).toBe('string');
    expect(decrypt(wrapped.encryption)).toEqual({ username: 'admin' });

    const encParams = encryptRequestParams({ q: 'hello', empty: '', arr: [] });
    expect(encParams.q).toBe(encodeURIComponent(encrypt('hello')));
    expect(encParams.empty).toBeUndefined();
    expect(encParams.arr).toBeUndefined();
  });
});
