import { evaluatePasswordStrength } from '@/utils/passwordRule';
import { cn } from '@/lib/utils';

const SCORE_META = [
  { label: '未输入', color: 'bg-muted' },
  { label: '较弱', color: 'bg-destructive' },
  { label: '一般', color: 'bg-amber-500' },
  { label: '良好', color: 'bg-sky-500' },
  { label: '强', color: 'bg-emerald-500' },
];

export interface StrengthMeterProps {
  password: string;
  className?: string;
}

export function StrengthMeter({ password, className }: StrengthMeterProps) {
  const score = evaluatePasswordStrength(password);
  const meta = SCORE_META[score] ?? SCORE_META[0];

  return (
    <div className={cn('space-y-1', className)}>
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={cn(
              'h-1.5 rounded-full transition-colors',
              score >= level ? meta.color : 'bg-muted'
            )}
          />
        ))}
      </div>
      {password && (
        <div className="flex justify-end text-[11px] text-muted-foreground">
          密码强度：<span className="ml-1 font-medium text-foreground">{meta.label}</span>
        </div>
      )}
    </div>
  );
}
