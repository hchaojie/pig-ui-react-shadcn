import * as React from 'react';
import { ForbiddenState } from '@/components/layout/status-states';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export interface PageContainerProps {
  children: React.ReactNode;
  pageTitle?: string;
  pageDescription?: string;
  pageHeaderAction?: React.ReactNode;
  scrollable?: boolean;
  isLoading?: boolean;
  access?: boolean;
  accessFallback?: React.ReactNode;
  className?: string;
}

export function PageContainer({
  children,
  pageTitle,
  pageDescription,
  pageHeaderAction,
  scrollable = true,
  isLoading = false,
  access = true,
  accessFallback,
  className,
}: PageContainerProps) {
  const hasHeader = Boolean(pageTitle || pageDescription || pageHeaderAction);

  const body = !access ? (
    accessFallback ?? <ForbiddenState />
  ) : isLoading ? (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-8 w-28" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  ) : (
    children
  );

  return (
    <div
      data-slot="page-container"
      className={cn(
        'flex h-full min-h-0 flex-1 flex-col',
        scrollable ? 'overflow-y-auto' : 'overflow-hidden',
        className
      )}
    >
      <div className="flex min-h-full flex-1 flex-col gap-4 p-4 md:p-5">
        {hasHeader && (
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              {pageTitle && (
                <h1 className="text-lg font-semibold tracking-tight text-foreground md:text-xl">
                  {pageTitle}
                </h1>
              )}
              {pageDescription && (
                <p className="text-xs text-muted-foreground md:text-sm">{pageDescription}</p>
              )}
            </div>
            {pageHeaderAction && <div className="flex items-center gap-2">{pageHeaderAction}</div>}
          </div>
        )}
        <div className="flex min-h-0 flex-1 flex-col">{body}</div>
      </div>
    </div>
  );
}
