import CryptoJS from 'crypto-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import {
  aesEncryptCaptcha,
  getMathCaptchaImageUrl,
  unwrapCaptchaResult,
} from '@/api/login/captcha';
import * as captchaApi from '@/api/login/captcha';
import { Verifition } from '@/components/business/Verifition';
import { resetRuntimeEnvOverrides, setRuntimeEnvOverrides } from '@/config/env';
import { CaptchaType } from '@/stores/siteConfig';

describe('Pig backend Verifition captcha protocol', () => {
  afterEach(() => {
    resetRuntimeEnvOverrides();
    vi.restoreAllMocks();
  });

  it('encrypts pointJson with AES-ECB/PKCS7 matching original Verifition/utils/ase.js', () => {
    const key = 'XwKsGlMcdPMEhR1B';
    const raw = JSON.stringify({ x: 120.5, y: 5.0 });
    const cipher = aesEncryptCaptcha(raw, key);
    const decrypted = CryptoJS.AES.decrypt(cipher, CryptoJS.enc.Utf8.parse(key), {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    }).toString(CryptoJS.enc.Utf8);
    expect(decrypted).toBe(raw);
  });

  it('builds math captcha image URL for microservice (/auth) and monolith (/admin)', () => {
    setRuntimeEnvOverrides({ apiUrl: '/api', isMicro: true });
    expect(getMathCaptchaImageUrl('abc-123')).toBe('/api/auth/code/image?randomStr=abc-123');

    setRuntimeEnvOverrides({ apiUrl: '/api', isMicro: false });
    expect(getMathCaptchaImageUrl('abc-123')).toBe('/api/admin/code/image?randomStr=abc-123');
  });

  it('unwraps both Pig R-wrapped and raw AJ-Captcha ResponseModel payloads', () => {
    expect(unwrapCaptchaResult({ code: 0, data: { repCode: '0000', repData: { token: 't1' } } })).toEqual({
      repCode: '0000',
      repData: { token: 't1' },
    });
    expect(unwrapCaptchaResult({ repCode: '0000', repData: { token: 't2' } })).toEqual({
      repCode: '0000',
      repData: { token: 't2' },
    });
  });

  it('loads backend clickWord image and renders wordList prompt from /auth/code/create', async () => {
    vi.spyOn(captchaApi, 'reqGetCaptcha').mockResolvedValue({
      repCode: '0000',
      repData: {
        originalImageBase64: 'iVBORw0KGgo=',
        token: 'tok-xyz',
        secretKey: 'XwKsGlMcdPMEhR1B',
        wordList: ['春', '花', '秋'],
      },
    });

    render(
      <Verifition
        open
        captchaType={CaptchaType.ClickWord}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('春，花，秋')).toBeInTheDocument();
      const img = screen.getByAltText('安全验证图') as HTMLImageElement;
      expect(img.src).toContain('data:image/png;base64,iVBORw0KGgo=');
    });
  });
});
