import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { ArrowRight, Check, Loader2, RefreshCw, ShieldCheck, X } from 'lucide-react';
import {
  aesEncryptCaptcha,
  reqCheckCaptcha,
  reqGetCaptcha,
} from '@/api/login/captcha';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { CaptchaType } from '@/stores/siteConfig';
import { cn } from '@/lib/utils';

const IMG_WIDTH = 330;
const IMG_HEIGHT = 155;
const CANONICAL_WIDTH = 310;
const CANONICAL_HEIGHT = 155;
const SLIDER_HANDLE_SIZE = 40;
const JIGSAW_WIDTH = Math.floor((IMG_WIDTH * 47) / CANONICAL_WIDTH);

export interface VerifitionSuccessPayload {
  captchaVerification: string;
}

export interface VerifitionProps {
  open: boolean;
  captchaType: string;
  onOpenChange: (open: boolean) => void;
  onSuccess: (payload: VerifitionSuccessPayload) => void;
}

interface ClickPoint {
  x: number;
  y: number;
}

type VerifyStatus = 'idle' | 'loading' | 'checking' | 'success' | 'error';

export function Verifition({ open, captchaType, onOpenChange, onSuccess }: VerifitionProps) {
  const effectiveType =
    captchaType === CaptchaType.BlockPuzzle ? CaptchaType.BlockPuzzle : CaptchaType.ClickWord;

  const [status, setStatus] = useState<VerifyStatus>('idle');
  const [backImgBase, setBackImgBase] = useState('');
  const [jigsawImgBase, setJigsawImgBase] = useState('');
  const [backToken, setBackToken] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [wordList, setWordList] = useState<string[]>([]);
  const [tipWords, setTipWords] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // blockPuzzle 滑块状态
  const [moveLeft, setMoveLeft] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartXRef = useRef(0);
  const dragStartTimeRef = useRef(0);
  const barTrackRef = useRef<HTMLDivElement | null>(null);

  // clickWord 点选状态
  const [clickPoints, setClickPoints] = useState<ClickPoint[]>([]);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const fetchCaptcha = useCallback(async () => {
    clearTimers();
    setStatus('loading');
    setTipWords('');
    setErrorMsg('');
    setMoveLeft(0);
    setDragging(false);
    setClickPoints([]);

    try {
      const res = await reqGetCaptcha(effectiveType);
      if (res.repCode === '0000' && res.repData?.originalImageBase64) {
        setBackImgBase(res.repData.originalImageBase64);
        setJigsawImgBase(res.repData.jigsawImageBase64 ?? '');
        setBackToken(res.repData.token ?? '');
        setSecretKey(res.repData.secretKey ?? '');
        setWordList(Array.isArray(res.repData.wordList) ? res.repData.wordList : []);
        setStatus('idle');
      } else {
        setBackImgBase('');
        setJigsawImgBase('');
        setErrorMsg(res.repMsg || '获取验证码图片失败，请点击刷新重试');
        setStatus('error');
      }
    } catch (err: any) {
      setBackImgBase('');
      setJigsawImgBase('');
      setErrorMsg(err?.msg || '无法连接后端验证码接口（/auth/code/create）');
      setStatus('error');
    }
  }, [clearTimers, effectiveType]);

  useEffect(() => {
    if (open) {
      void fetchCaptcha();
    } else {
      clearTimers();
    }
    return clearTimers;
  }, [open, fetchCaptcha, clearTimers]);

  // ============================================================
  // 1. 滑动拼图（blockPuzzle）交互
  // ============================================================
  const maxSlideDistance = IMG_WIDTH - SLIDER_HANDLE_SIZE;

  const handleSlideStart = (e: PointerEvent<HTMLDivElement>) => {
    if (status !== 'idle' || !backImgBase) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    dragStartTimeRef.current = Date.now();
    setDragging(true);
    setTipWords('');
  };

  const handleSlideMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || status !== 'idle') return;
    const delta = e.clientX - dragStartXRef.current;
    const clamped = Math.max(0, Math.min(maxSlideDistance, delta));
    setMoveLeft(clamped);
  };

  const handleSlideEnd = async () => {
    if (!dragging || status !== 'idle') return;
    setDragging(false);

    if (moveLeft <= 2) {
      setMoveLeft(0);
      return;
    }

    setStatus('checking');
    const elapsedSec = ((Date.now() - dragStartTimeRef.current) / 1000).toFixed(2);
    const scaledX = (moveLeft * CANONICAL_WIDTH) / IMG_WIDTH;
    const rawPoint = JSON.stringify({ x: scaledX, y: 5.0 });
    const pointJson = secretKey ? aesEncryptCaptcha(rawPoint, secretKey) : rawPoint;

    try {
      const res = await reqCheckCaptcha({
        captchaType: effectiveType,
        pointJson,
        token: backToken,
      });

      if (res.repCode === '0000') {
        const rawVerification = `${backToken}---${rawPoint}`;
        const captchaVerification = secretKey
          ? aesEncryptCaptcha(rawVerification, secretKey)
          : rawVerification;

        setStatus('success');
        setTipWords(`${elapsedSec}s 验证成功`);
        scheduleTimer(() => {
          onOpenChange(false);
          onSuccess({ captchaVerification });
        }, 700);
      } else {
        setStatus('error');
        setTipWords(res.repMsg || '验证失败，请重试');
        scheduleTimer(() => {
          void fetchCaptcha();
        }, 900);
      }
    } catch {
      setStatus('error');
      setTipWords('验证失败，请重试');
      scheduleTimer(() => {
        void fetchCaptcha();
      }, 900);
    }
  };

  // ============================================================
  // 2. 文字点选（clickWord）交互
  // ============================================================
  const requiredCount = wordList.length > 0 ? wordList.length : 3;

  const handleImageClick = (e: MouseEvent<HTMLImageElement>) => {
    if (status !== 'idle' || !backImgBase || clickPoints.length >= requiredCount) return;

    const rect = imgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const localX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const localY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    const nextPoints = [...clickPoints, { x: localX, y: localY }];
    setClickPoints(nextPoints);

    if (nextPoints.length === requiredCount) {
      setStatus('checking');
      const scaledPoints = nextPoints.map((p) => ({
        x: Math.round((CANONICAL_WIDTH * p.x) / rect.width),
        y: Math.round((CANONICAL_HEIGHT * p.y) / rect.height),
      }));
      const rawPoints = JSON.stringify(scaledPoints);
      const pointJson = secretKey ? aesEncryptCaptcha(rawPoints, secretKey) : rawPoints;

      scheduleTimer(async () => {
        try {
          const res = await reqCheckCaptcha({
            captchaType: effectiveType,
            pointJson,
            token: backToken,
          });

          if (res.repCode === '0000') {
            const rawVerification = `${backToken}---${rawPoints}`;
            const captchaVerification = secretKey
              ? aesEncryptCaptcha(rawVerification, secretKey)
              : rawVerification;

            setStatus('success');
            setTipWords('验证成功');
            scheduleTimer(() => {
              onOpenChange(false);
              onSuccess({ captchaVerification });
            }, 600);
          } else {
            setStatus('error');
            setTipWords(res.repMsg || '验证失败，请重新点选');
            scheduleTimer(() => {
              void fetchCaptcha();
            }, 800);
          }
        } catch {
          setStatus('error');
          setTipWords('验证失败，请重新点选');
          scheduleTimer(() => {
            void fetchCaptcha();
          }, 800);
        }
      }, 250);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[374px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm">
            <ShieldCheck className="size-4 text-primary" />
            请完成安全验证
          </DialogTitle>
          <DialogDescription className="sr-only">
            {effectiveType === CaptchaType.BlockPuzzle
              ? '拖动滑块完成后端拼图安全验证'
              : '按顺序点击图片中的文字完成安全验证'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3 select-none">
          {/* 后端验证码图片画布（330 × 155，与原 pig-ui 比例 100% 一致） */}
          <div
            className="relative overflow-hidden rounded-lg border border-border bg-muted/40 shadow-xs"
            style={{ width: IMG_WIDTH, height: IMG_HEIGHT }}
          >
            {status === 'loading' ? (
              <Skeleton className="size-full rounded-none" />
            ) : backImgBase ? (
              <>
                <img
                  ref={imgRef}
                  src={`data:image/png;base64,${backImgBase}`}
                  alt="安全验证图"
                  draggable={false}
                  onClick={effectiveType === CaptchaType.ClickWord ? handleImageClick : undefined}
                  className={cn(
                    'block size-full object-fill select-none',
                    effectiveType === CaptchaType.ClickWord && status === 'idle' && 'cursor-crosshair'
                  )}
                />

                {/* 滑块拼图块叠加层 */}
                {effectiveType === CaptchaType.BlockPuzzle && jigsawImgBase && (
                  <img
                    src={`data:image/png;base64,${jigsawImgBase}`}
                    alt="拼图滑块"
                    draggable={false}
                    className="pointer-events-none absolute top-0 select-none"
                    style={{
                      width: JIGSAW_WIDTH,
                      height: IMG_HEIGHT,
                      left: moveLeft,
                      transition: dragging ? 'none' : 'left 250ms ease',
                    }}
                  />
                )}

                {/* 点选序号标记 */}
                {effectiveType === CaptchaType.ClickWord &&
                  clickPoints.map((pt, index) => (
                    <span
                      key={index}
                      className="pointer-events-none absolute z-10 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-500 text-xs font-semibold text-white shadow-sm ring-2 ring-white"
                      style={{ left: pt.x, top: pt.y }}
                    >
                      {index + 1}
                    </span>
                  ))}
              </>
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-2 px-4 text-center text-xs text-muted-foreground">
                <span>{errorMsg || '验证码图片加载失败'}</span>
                <Button variant="outline" size="xs" onClick={() => void fetchCaptcha()}>
                  <RefreshCw className="size-3" />
                  重新获取
                </Button>
              </div>
            )}

            {/* 右上角刷新按钮 */}
            {status !== 'success' && (
              <button
                type="button"
                onClick={() => void fetchCaptcha()}
                aria-label="刷新验证码"
                className="absolute top-2 right-2 z-20 flex size-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-xs transition-colors hover:bg-background"
              >
                <RefreshCw className={cn('size-3.5', status === 'loading' && 'animate-spin')} />
              </button>
            )}

            {/* 底部结果提示条 */}
            {tipWords && (
              <div
                className={cn(
                  'absolute inset-x-0 bottom-0 z-20 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs',
                  status === 'success' ? 'bg-emerald-600/90' : 'bg-destructive/90'
                )}
              >
                {tipWords}
              </div>
            )}
          </div>

          {/* 底部交互条：blockPuzzle 滑块轨道 / clickWord 提示条 */}
          {effectiveType === CaptchaType.BlockPuzzle ? (
            <div
              ref={barTrackRef}
              className={cn(
                'relative flex h-10 items-center justify-center overflow-hidden rounded-full border text-xs font-medium transition-colors',
                status === 'success'
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : status === 'error'
                    ? 'border-destructive bg-destructive/10 text-destructive'
                    : 'border-border bg-muted/60 text-muted-foreground'
              )}
              style={{ width: IMG_WIDTH }}
            >
              {/* 左侧已滑过轨迹 */}
              <div
                className={cn(
                  'pointer-events-none absolute inset-y-0 left-0',
                  status === 'success'
                    ? 'bg-emerald-500/20'
                    : status === 'error'
                      ? 'bg-destructive/20'
                      : 'bg-primary/15'
                )}
                style={{
                  width: moveLeft + SLIDER_HANDLE_SIZE / 2,
                  transition: dragging ? 'none' : 'width 250ms ease',
                }}
              />

              <span className="pointer-events-none z-10">
                {status === 'checking'
                  ? '校验中...'
                  : status === 'success'
                    ? tipWords || '验证成功'
                    : dragging
                      ? ''
                      : '向右滑动完成拼图验证'}
              </span>

              {/* 可拖动滑块手柄 */}
              <div
                role="slider"
                aria-label="拖动滑块完成验证"
                aria-valuemin={0}
                aria-valuemax={maxSlideDistance}
                aria-valuenow={Math.round(moveLeft)}
                tabIndex={0}
                onPointerDown={handleSlideStart}
                onPointerMove={handleSlideMove}
                onPointerUp={() => void handleSlideEnd()}
                onPointerCancel={() => void handleSlideEnd()}
                className={cn(
                  'absolute top-0 z-20 flex size-10 cursor-grab touch-none items-center justify-center rounded-full border shadow-sm active:cursor-grabbing',
                  status === 'success'
                    ? 'border-emerald-600 bg-emerald-500 text-white'
                    : status === 'error'
                      ? 'border-destructive bg-destructive text-white'
                      : dragging
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground hover:border-primary/60'
                )}
                style={{
                  left: moveLeft,
                  transition: dragging ? 'none' : 'left 250ms ease',
                }}
              >
                {status === 'checking' ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : status === 'success' ? (
                  <Check className="size-4" />
                ) : status === 'error' ? (
                  <X className="size-4" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'flex h-10 items-center justify-center rounded-lg border px-3 text-xs font-medium transition-colors',
                status === 'success'
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : status === 'error'
                    ? 'border-destructive bg-destructive/10 text-destructive'
                    : 'border-border bg-muted/40 text-muted-foreground'
              )}
              style={{ width: IMG_WIDTH }}
            >
              {status === 'loading' ? (
                '正在加载安全验证图片...'
              ) : status === 'checking' ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" />
                  正在校验...
                </span>
              ) : status === 'success' ? (
                '验证成功'
              ) : status === 'error' ? (
                tipWords || errorMsg || '验证失败，请重新点选'
              ) : wordList.length > 0 ? (
                <span>
                  请依次点击【
                  <span className="font-semibold text-primary">{wordList.join('，')}</span>】
                </span>
              ) : (
                '请按提示依次点击图片中的文字'
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
