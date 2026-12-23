import { cn } from '@/lib/utils';

export interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'size-7 rounded-lg',
  md: 'size-8 rounded-xl',
  lg: 'size-9 rounded-xl',
};

export function BrandLogo({ className, size = 'md' }: BrandLogoProps) {
  return (
    <span
      data-slot="brand-logo"
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-xs',
        SIZE_CLASSES[size],
        className
      )}
    >
      <svg viewBox="0 0 64 64" fill="none" className="size-[72%]" aria-hidden="true">
        <path
          d="M32 6 Q37.5 26.5 58 32 Q37.5 37.5 32 58 Q26.5 37.5 6 32 Q26.5 26.5 32 6 Z M32 15.8 Q35.6 28.4 48.2 32 Q35.6 35.6 32 48.2 Q28.4 35.6 15.8 32 Q28.4 28.4 32 15.8 Z"
          fill="currentColor"
          fillRule="evenodd"
        />
        <path
          d="M32 21.8 Q34.5 29.5 42.2 32 Q34.5 34.5 32 42.2 Q29.5 34.5 21.8 32 Q29.5 29.5 32 21.8 Z"
          fill="currentColor"
          fillOpacity="0.55"
        />
      </svg>
    </span>
  );
}
