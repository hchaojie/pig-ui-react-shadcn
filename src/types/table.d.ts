import type { RowData } from '@tanstack/react-table';
import type { ComponentType } from 'react';

export interface DataTableFilterOption {
  label: string;
  value: string;
  count?: number;
  icon?: ComponentType<{ className?: string }>;
}

export type ColumnFilterVariant = 'text' | 'number' | 'select' | 'multiSelect' | 'date' | 'dateRange';

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    label?: string;
    placeholder?: string;
    variant?: ColumnFilterVariant;
    options?: DataTableFilterOption[];
    unit?: string;
  }
}
