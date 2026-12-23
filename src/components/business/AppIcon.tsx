import {
  BookOpen,
  Building2,
  Clock,
  Cpu,
  Database,
  FileText,
  Grid2X2,
  Home,
  LayoutGrid,
  Mail,
  Menu,
  Settings,
  Shield,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ICON_MAP: Record<string, LucideIcon> = {
  'ele-HomeFilled': Home,
  'ele-Setting': Settings,
  'ele-User': User,
  'ele-UserFilled': Shield,
  'ele-Menu': Menu,
  'ele-OfficeBuilding': Building2,
  'ele-Collection': BookOpen,
  'ele-Document': FileText,
  'ele-Tools': Wrench,
  'ele-Timer': Clock,
  'ele-Message': Mail,
  'ele-Cpu': Cpu,
  'ele-Coin': Database,
  'ele-Grid': Grid2X2,
  'ele-Users': Users,
};

export interface AppIconProps {
  name?: string;
  className?: string;
}

export function AppIcon({ name, className }: AppIconProps) {
  const Icon = (name && ICON_MAP[name]) || LayoutGrid;
  return <Icon className={cn('size-4 shrink-0', className)} />;
}
