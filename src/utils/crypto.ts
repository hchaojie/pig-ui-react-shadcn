import CryptoJS from 'crypto-js';
import { sm4 } from 'sm-crypto';

/** AES-128-CFB / NoPadding（IV 等于密钥，与 Pig 后端字节级一致） */
export function aesEncrypt(src: string, keyWord: string): string {
  const key = CryptoJS.enc.Utf8.parse(keyWord);
  const encrypted = CryptoJS.AES.encrypt(src, key, {
    iv: key,
    mode: CryptoJS.mode.CFB,
    padding: CryptoJS.pad.NoPadding,
  });
  return encrypted.toString();
}

export function aesDecrypt(src: string, keyWord: string): string {
  const key = CryptoJS.enc.Utf8.parse(keyWord);
  const decrypted = CryptoJS.AES.decrypt(src, key, {
    iv: key,
    mode: CryptoJS.mode.CFB,
    padding: CryptoJS.pad.NoPadding,
  });
  return decrypted.toString(CryptoJS.enc.Utf8);
}

/** 国密 SM4 加密（密钥须为 32 位 HEX 字符串） */
export function sm4Encrypt(src: string, hexKey: string): string {
  return sm4.encrypt(src, hexKey);
}

export function sm4Decrypt(src: string, hexKey: string): string {
  return sm4.decrypt(src, hexKey);
}

export function base64Encrypt(src: string): string {
  const encodedWord = CryptoJS.enc.Utf8.parse(src);
  return CryptoJS.enc.Base64.stringify(encodedWord);
}
