import { Badge } from '@/components/ui/badge';
import { useDict } from '@/hooks/useDict';

export interface DictTagProps {
  type: string;
  value?: string | number | null;
}

export function DictTag({ type, value }: DictTagProps) {
  const items = useDict(type);
  const strVal = value === undefined || value === null ? '' : String(value);
  const matched = items.find((item) => item.value === strVal);

  return (
    <Badge variant={matched?.colorType ?? 'secondary'}>
      {matched?.label ?? (strVal || '-')}
    </Badge>
  );
}
