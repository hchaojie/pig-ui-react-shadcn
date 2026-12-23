import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDict } from '@/hooks/useDict';

export interface DictSelectProps {
  type: string;
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  className?: string;
}

export function DictSelect({
  type,
  value,
  onChange,
  placeholder = '请选择',
  className,
}: DictSelectProps) {
  const items = useDict(type);

  return (
    <Select
      value={value ?? ''}
      onValueChange={(next) => {
        if (next !== null) onChange?.(String(next));
      }}
    >
      <SelectTrigger className={className ?? 'w-full'}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
