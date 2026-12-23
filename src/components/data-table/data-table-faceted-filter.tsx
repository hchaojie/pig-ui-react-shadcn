import type { Column } from '@tanstack/react-table';
import { PlusCircle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import type { DataTableFilterOption } from '@/types/table';

export interface DataTableFacetedFilterProps<TData, TValue> {
  column: Column<TData, TValue>;
  title: string;
  options: DataTableFilterOption[];
  multiple?: boolean;
}

export function DataTableFacetedFilter<TData, TValue>({
  column,
  title,
  options,
  multiple = true,
}: DataTableFacetedFilterProps<TData, TValue>) {
  const filterValue = column.getFilterValue();
  const selectedValues = new Set<string>(
    Array.isArray(filterValue)
      ? filterValue.map(String)
      : filterValue
        ? [String(filterValue)]
        : []
  );

  const toggleValue = (val: string) => {
    if (!multiple) {
      column.setFilterValue(selectedValues.has(val) ? undefined : [val]);
      return;
    }
    const next = new Set(selectedValues);
    if (next.has(val)) {
      next.delete(val);
    } else {
      next.add(val);
    }
    column.setFilterValue(next.size > 0 ? Array.from(next) : undefined);
  };

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" className="h-8 border-dashed" />}>
        <PlusCircle className="size-3.5" />
        <span>{title}</span>
        {selectedValues.size > 0 && (
          <>
            <Separator orientation="vertical" className="mx-1 h-4" />
            <Badge variant="secondary" className="px-1.5 font-normal">
              {selectedValues.size}
            </Badge>
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-52 p-2">
        <div className="space-y-1">
          {options.map((opt) => {
            const checked = selectedValues.has(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleValue(opt.value)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent"
              >
                <Checkbox checked={checked} tabIndex={-1} className="pointer-events-none" />
                <span className="flex-1 truncate">{opt.label}</span>
              </button>
            );
          })}
        </div>
        {selectedValues.size > 0 && (
          <>
            <Separator className="my-2" />
            <Button
              variant="ghost"
              size="xs"
              className="w-full justify-center"
              onClick={() => column.setFilterValue(undefined)}
            >
              <XCircle className="size-3.5" />
              清空筛选
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
