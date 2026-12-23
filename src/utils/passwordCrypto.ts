import { getRuntimeEnv } from '@/config/env';
import { aesEncrypt, sm4Encrypt } from '@/utils/crypto';

const AES = 'AES';
const SM4 = 'SM4';
const SM4_HEX_KEY_PATTERN = /^[0-9a-fA-F]{32}$/;

/**
 * 登录密码加密，与 Pig 后端 security.encode-type / security.encode-key 对齐：
 * - AES：16 字符 UTF-8 密钥，AES-CFB/NoPadding，IV = Key，输出 Base64
 * - SM4：32 位 HEX 密钥，输出 HEX
 */
export function encryptPassword(password: string): string {
  const env = getRuntimeEnv();
  const encryptType = (env.pwdEncType || AES).toUpperCase();
  const encryptKey = env.pwdEncKey;

  if (encryptType === AES) {
    return aesEncrypt(password, encryptKey);
  }

  if (encryptType === SM4) {
    if (!SM4_HEX_KEY_PATTERN.test(encryptKey)) {
      throw new Error('SM4 password encryption key must be 32 hex characters');
    }
    return sm4Encrypt(password, encryptKey);
  }

  throw new Error(`Unsupported password encryption type: ${encryptType}`);
}
