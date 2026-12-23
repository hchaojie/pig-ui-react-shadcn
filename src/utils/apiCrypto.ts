import { getRuntimeEnv } from '@/config/env';
import { aesDecrypt, aesEncrypt, sm4Decrypt, sm4Encrypt } from '@/utils/crypto';

function isApiEncryptionEnabled(): boolean {
  const env = getRuntimeEnv();
  return Boolean(env.sm4EncKey) || env.apiEncEnabled;
}

function encryptRaw(data: string): string {
  const env = getRuntimeEnv();
  if (env.sm4EncKey) {
    return sm4Encrypt(data, env.sm4EncKey);
  }
  return aesEncrypt(data, env.pwdEncKey);
}

function decryptRaw(encryptedData: string): string {
  const env = getRuntimeEnv();
  if (env.sm4EncKey) {
    return sm4Decrypt(encryptedData, env.sm4EncKey);
  }
  return aesDecrypt(encryptedData, env.pwdEncKey);
}

export function encrypt(data: unknown): string {
  if (data === undefined || data === null || data === '') return '';
  if (!isApiEncryptionEnabled()) return typeof data === 'string' ? data : JSON.stringify(data);
  const text = typeof data === 'string' || typeof data === 'number' ? String(data) : JSON.stringify(data);
  return encryptRaw(text);
}

export function decrypt<T = any>(encryptedData: string): T | null {
  if (!encryptedData) return null;
  if (!isApiEncryptionEnabled()) return encryptedData as unknown as T;
  const decrypted = decryptRaw(encryptedData);
  try {
    return JSON.parse(decrypted) as T;
  } catch {
    return decrypted as unknown as T;
  }
}

export function encryptRequestParams(params: Record<string, any>): Record<string, any> {
  if (!isApiEncryptionEnabled()) return params;
  const encryptedParams: Record<string, string> = {};
  for (const [paramKey, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') continue;
    if (Array.isArray(value) && value.length === 0) continue;
    encryptedParams[paramKey] = encodeURIComponent(encrypt(String(value)));
  }
  return encryptedParams;
}

export function wrapEncryption<T = any>(data: T): { encryption: string } | T {
  if (!isApiEncryptionEnabled()) return data;
  return {
    encryption: encrypt(data),
  };
}
