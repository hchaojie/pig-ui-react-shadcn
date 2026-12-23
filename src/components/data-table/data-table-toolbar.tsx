import type { ReactNode } from 'react';
import type { Column, Table } from '@tanstack/react-table';
import { RotateCcw } from 'lucide-react';
import { DataTableFacetedFilter } from '@/components/data-table/data-table-faceted-filter';
import { DataTableViewOptions } from '@/components/data-table/data-table-view-options';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  children?: ReactNode;
}

function ColumnFilterControl<TData>({ column }: { column: Column<TData, unknown> }) {
  const meta = column.columnDef.meta;
  if (!meta?.variant) return null;

  if (meta.variant === 'text' || meta.variant === 'number') {
    return (
      <Input
        type={meta.variant === 'number' ? 'number' : 'text'}
        value={String(column.getFilterValue() ?? '')}
        onChange={(e) => column.setFilterValue(e.target.value || undefined)}
        placeholder={meta.placeholder ?? `搜索 ${meta.label ?? column.id}...`}
        className="h-8 w-44"
      />
    );
  }

  if ((meta.variant === 'select' || meta.variant === 'multiSelect') && meta.options?.length) {
    return (
      <DataTableFacetedFilter
        column={column}
        title={meta.label ?? column.id}
        options={meta.options}
        multiple={meta.variant === 'multiSelect'}
      />
    );
  }

  return null;
}

export function DataTableToolbar<TData>({ table, children }: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;
  const filterableColumns = table
    .getAllColumns()
    .filter((column) => column.getCanFilter() && Boolean(column.columnDef.meta?.variant));

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {filterableColumns.map((column) => (
          <ColumnFilterControl key={column.id} column={column} />
        ))}
        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs"
            onClick={() => table.resetColumnFilters()}
          >
            <RotateCcw className="size-3.5" />
            重置筛选
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        <DataTableViewOptions table={table} />
      </div>
    </div>
  );
}
