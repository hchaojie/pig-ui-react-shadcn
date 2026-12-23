import * as React from 'react';
import { ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

export type ChartConfig = Record<
  string,
  {
    label: string;
    color?: string;
  }
>;

interface ChartContainerProps extends React.ComponentProps<'div'> {
  config: ChartConfig;
  children: React.ReactElement;
}

function ChartContainer({ config, className, children, style, ...props }: ChartContainerProps) {
  const cssVars = React.useMemo(() => {
    const vars: Record<string, string> = {};
    for (const [key, entry] of Object.entries(config)) {
      if (entry.color) {
        vars[`--color-${key}`] = entry.color;
      }
    }
    return vars;
  }, [config]);

  return (
    <div
      data-slot="chart"
      style={{ ...cssVars, ...style } as React.CSSProperties}
      className={cn('h-[240px] w-full text-xs', className)}
      {...props}
    >
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}

export { ChartContainer };
