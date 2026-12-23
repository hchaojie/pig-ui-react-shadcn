import * as React from 'react';
import { AlertTriangle, FileQuestion, Inbox, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StatusStateBaseProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

function StatusCard({
  icon,
  code,
  title,
  description,
  action,
  className,
}: StatusStateBaseProps & {
  icon: React.ReactNode;
  code?: string;
  title: string;
  description: string;
}) {
  return (
    <div
      data-slot="status-state"
      className={cn(
        'flex min-h-[320px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/50 p-8 text-center',
        className
      )}
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        {icon}
      </div>
      {code && <span className="font-mono text-xs font-semibold tracking-widest text-muted-foreground">{code}</span>}
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-2 flex items-center gap-2">{action}</div>}
    </div>
  );
}

export function NotFoundState({
  title = '页面未找到',
  description = '您访问的资源不存在、已被移除或当前账号暂无路由配置。',
  action,
  className,
}: StatusStateBaseProps) {
  return (
    <StatusCard
      code="404"
      icon={<FileQuestion className="size-7" />}
      title={title}
      description={description}
      action={action}
      className={className}
    />
  );
}

export function ForbiddenState({
  title = '暂无访问权限',
  description = '您当前的账号或角色缺少访问此页面/资源的权限，请联系管理员授权。',
  action,
  className,
}: StatusStateBaseProps) {
  return (
    <StatusCard
      code="403"
      icon={<ShieldAlert className="size-7 text-amber-500" />}
      title={title}
      description={description}
      action={action}
      className={className}
    />
  );
}

export function ErrorState({
  title = '加载失败',
  description = '请求数据时发生异常，请检查网络或后端服务状态后重试。',
  onRetry,
  action,
  className,
}: StatusStateBaseProps & { onRetry?: () => void }) {
  return (
    <StatusCard
      code="500"
      icon={<AlertTriangle className="size-7 text-destructive" />}
      title={title}
      description={description}
      action={
        action ??
        (onRetry ? (
          <Button variant="outline" onClick={onRetry}>
            重新加载
          </Button>
        ) : null)
      }
      className={className}
    />
  );
}

export function EmptyState({
  title = '暂无数据',
  description = '当前筛选条件下没有找到匹配的记录。',
  action,
  className,
}: StatusStateBaseProps) {
  return (
    <StatusCard
      icon={<Inbox className="size-7" />}
      title={title}
      description={description}
      action={action}
      className={className}
    />
  );
}
