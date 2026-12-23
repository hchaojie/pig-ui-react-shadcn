import { useMemo, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { CaptchaType } from '@/stores/siteConfig';

export interface VerifitionProps {
  open: boolean;
  captchaType: string;
  onOpenChange: (open: boolean) => void;
  onSuccess: (payload: { captchaVerification: string; code: string; randomStr: string }) => void;
}

export function Verifition({ open, captchaType, onOpenChange, onSuccess }: VerifitionProps) {
  const [seed, setSeed] = useState(1);
  const [sliderValue, setSliderValue] = useState<number[]>([0]);
  const [mathAnswer, setMathAnswer] = useState('');
  const [error, setError] = useState('');

  const challenge = useMemo(() => {
    const a = ((seed * 7) % 9) + 2;
    const b = ((seed * 5) % 8) + 1;
    const targetPos = 60 + ((seed * 11) % 25);
    return { a, b, answer: String(a + b), targetPos };
  }, [seed]);

  const handleRefresh = () => {
    setSeed((s) => s + 1);
    setSliderValue([0]);
    setMathAnswer('');
    setError('');
  };

  const handleVerify = () => {
    const randomStr = `${Date.now()}${seed}`;
    if (captchaType === CaptchaType.Math) {
      if (mathAnswer.trim() !== challenge.answer) {
        setError('计算结果不正确，请重试');
        return;
      }
      onSuccess({
        captchaVerification: window.btoa(`math:${mathAnswer.trim()}`),
        code: mathAnswer.trim(),
        randomStr,
      });
      onOpenChange(false);
      return;
    }

    // blockPuzzle / clickWord 滑动确认校验
    if (Math.abs((sliderValue[0] ?? 0) - challenge.targetPos) > 12) {
      setError(`请将滑块拖至约 ${challenge.targetPos}% 目标缺口位置`);
      return;
    }

    onSuccess({
      captchaVerification: window.btoa(`${captchaType}:${sliderValue[0]}`),
      code: String(sliderValue[0]),
      randomStr,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" />
            安全行为验证
          </DialogTitle>
          <DialogDescription>
            {captchaType === CaptchaType.Math
              ? '请完成下方算术题以继续'
              : '拖动滑块对齐目标缺口以完成验证'}
          </DialogDescription>
        </DialogHeader>

        {captchaType === CaptchaType.Math ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-4 py-3 font-mono text-lg font-bold tracking-widest">
              <span>
                {challenge.a} + {challenge.b} = ?
              </span>
              <Button variant="ghost" size="icon-sm" onClick={handleRefresh} aria-label="Refresh">
                <RefreshCw className="size-4" />
              </Button>
            </div>
            <Input
              value={mathAnswer}
              onChange={(e) => {
                setMathAnswer(e.target.value);
                setError('');
              }}
              placeholder="输入计算结果"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative h-24 overflow-hidden rounded-lg border bg-gradient-to-br from-primary/15 via-muted to-accent">
              <div
                className="absolute top-6 size-10 rounded-md border-2 border-dashed border-primary bg-primary/15"
                style={{ left: `calc(${challenge.targetPos}% - 20px)` }}
              />
              <div
                className="absolute top-6 size-10 rounded-md bg-primary/85 shadow-md transition-all"
                style={{ left: `calc(${sliderValue[0] ?? 0}% - 20px)` }}
              />
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={handleRefresh}
                className="absolute top-2 right-2 bg-background/80"
                aria-label="Refresh"
              >
                <RefreshCw className="size-3.5" />
              </Button>
            </div>
            <Slider
              value={sliderValue}
              onValueChange={(val) => {
                setSliderValue(typeof val === 'number' ? [val] : [...val]);
                setError('');
              }}
              min={0}
              max={100}
            />
          </div>
        )}

        {error && <p className="text-xs text-destructive">{error}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleVerify}>确认验证</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
