import CryptoJS from 'crypto-js';
import { getRuntimeEnv } from '@/config/env';
import request from '@/utils/request';

export interface CaptchaRepData {
  originalImageBase64?: string;
  jigsawImageBase64?: string;
  token?: string;
  secretKey?: string;
  wordList?: string[];
  result?: boolean;
}

export interface CaptchaResponseModel {
  repCode: string;
  repMsg?: string;
  repData?: CaptchaRepData;
  success?: boolean;
}

/**
 * AJ-Captcha / Pig 行为验证码专用加密：
 * AES-ECB + PKCS7（与登录密码的 AES-CFB/NoPadding 不同，需严格对齐原 pig-ui Verifition/utils/ase.js）
 */
export function aesEncryptCaptcha(word: string, keyWord = 'XwKsGlMcdPMEhR1B'): string {
  const key = CryptoJS.enc.Utf8.parse(keyWord);
  const srcs = CryptoJS.enc.Utf8.parse(word);
  const encrypted = CryptoJS.AES.encrypt(srcs, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
}

export function unwrapCaptchaResult(payload: any): CaptchaResponseModel {
  if (payload && typeof payload === 'object') {
    if (typeof payload.repCode === 'string') {
      return payload as CaptchaResponseModel;
    }
    if (payload.data && typeof payload.data.repCode === 'string') {
      return payload.data as CaptchaResponseModel;
    }
  }
  return { repCode: '9999', repMsg: '验证码服务响应格式异常' };
}

/** 获取后端生成的行为验证图片与 token（clickWord / blockPuzzle） */
export async function reqGetCaptcha(captchaType: string): Promise<CaptchaResponseModel> {
  const raw = await request({
    url: '/auth/code/create',
    method: 'get',
    params: { captchaType },
    headers: {
      skipToken: true,
    },
  });
  return unwrapCaptchaResult(raw);
}

/** 校验滑动/点选坐标 */
export async function reqCheckCaptcha(params: {
  captchaType: string;
  pointJson: string;
  token: string;
}): Promise<CaptchaResponseModel> {
  const raw = await request({
    url: '/auth/code/check',
    method: 'post',
    params,
    headers: {
      skipToken: true,
    },
  });
  return unwrapCaptchaResult(raw);
}

/** 构造后端数学图形验证码图片地址（适配微服务 /auth 与单体 /admin） */
export function getMathCaptchaImageUrl(randomStr: string): string {
  const env = getRuntimeEnv();
  const base = env.apiUrl.replace(/\/$/, '');
  const prefix = env.isMicro ? '/auth' : '/admin';
  return `${base}${prefix}/code/image?randomStr=${encodeURIComponent(randomStr)}`;
}
