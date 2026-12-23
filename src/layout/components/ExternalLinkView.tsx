import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ExternalLinkViewProps {
  url: string;
}

export default function ExternalLinkView({ url }: ExternalLinkViewProps) {
  return (
    <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <ExternalLink className="size-6" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold">外部链接页面</h3>
        <p className="max-w-md truncate text-xs text-muted-foreground">{url}</p>
      </div>
      <Button onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}>
        <ExternalLink className="size-4" />
        在新窗口打开
      </Button>
    </div>
  );
}
