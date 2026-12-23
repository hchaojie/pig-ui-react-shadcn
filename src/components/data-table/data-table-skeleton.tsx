import { Skeleton } from '@/components/ui/skeleton';

export interface DataTableSkeletonProps {
  columnCount?: number;
  rowCount?: number;
}

export function DataTableSkeleton({ columnCount = 5, rowCount = 6 }: DataTableSkeletonProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-8 w-24" />
        </div>
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="overflow-hidden rounded-xl border border-border">
        <div className="divide-y divide-border">
          {Array.from({ length: rowCount }).map((_, rowIdx) => (
            <div key={rowIdx} className="grid gap-3 px-3 py-3" style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}>
              {Array.from({ length: columnCount }).map((_, colIdx) => (
                <Skeleton key={colIdx} className="h-4 w-full" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
