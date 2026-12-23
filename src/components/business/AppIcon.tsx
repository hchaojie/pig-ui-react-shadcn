import { isImageIconUrl, resolveIconComponent } from '@/lib/icons';
import { cn } from '@/lib/utils';

export interface AppIconProps {
  name?: string;
  routePath?: string;
  title?: string;
  className?: string;
}

export function AppIcon({ name, routePath, title, className }: AppIconProps) {
  if (isImageIconUrl(name)) {
    return (
      <img
        src={name}
        alt=""
        aria-hidden="true"
        className={cn('size-4 shrink-0 rounded-xs object-contain', className)}
      />
    );
  }

  const Icon = resolveIconComponent(name, routePath, title);
  return <Icon className={cn('size-4 shrink-0', className)} />;
}
