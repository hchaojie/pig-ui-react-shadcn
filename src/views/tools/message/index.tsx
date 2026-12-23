import { useState } from 'react';
import { CheckCheck, Megaphone, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageContainer } from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FileUploader } from '@/components/ui/file-uploader';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useMsgStore } from '@/stores/msg';

export default function MessageCenterPage() {
  const notices = useMsgStore((s) => s.notices);
  const markAsRead = useMsgStore((s) => s.markAsRead);
  const markAllAsRead = useMsgStore((s) => s.markAllAsRead);

  const [tab, setTab] = useState<'all' | 'notice' | 'news'>('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);

  const filtered = notices.filter((n) => (tab === 'all' ? true : n.category === tab));

  const handlePublish = () => {
    if (!title.trim() || !content.trim()) {
      toast.error('请填写公告标题与正文');
      return;
    }
    useMsgStore.setState((state) => ({
      notices: [
        {
          id: `n-${Date.now()}`,
          title,
          category: 'notice',
          content,
          createTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
          read: false,
        },
        ...state.notices,
      ],
    }));
    setComposeOpen(false);
    setTitle('');
    setContent('');
    setAttachments([]);
    toast.success('站内公告已发布');
  };

  return (
    <PageContainer
      pageTitle="消息与公告中心"
      pageDescription="站内通知推送、已读追踪与附件发布"
      pageHeaderAction={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={markAllAsRead}>
            <CheckCheck className="size-3.5" />
            全部已读
          </Button>
          <Button size="sm" onClick={() => setComposeOpen(true)}>
            <Plus className="size-3.5" />
            发布公告
          </Button>
        </div>
      }
    >
      <Tabs value={tab} onValueChange={(v) => setTab(v as 'all' | 'notice' | 'news')}>
        <TabsList>
          <TabsTrigger value="all">全部 ({notices.length})</TabsTrigger>
          <TabsTrigger value="notice">系统公告</TabsTrigger>
          <TabsTrigger value="news">版本动态</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-3 space-y-3">
          {filtered.map((item) => (
            <Card key={item.id}>
              <CardHeader className="flex-row items-start justify-between gap-4">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Megaphone className="size-4 text-primary" />
                    {item.title}
                    {!item.read && <Badge variant="info">未读</Badge>}
                  </CardTitle>
                  <CardDescription>{item.createTime}</CardDescription>
                </div>
                {!item.read && (
                  <Button variant="ghost" size="xs" onClick={() => markAsRead(item.id)}>
                    标为已读
                  </Button>
                )}
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{item.content}</CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>发布站内公告</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>公告标题</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>公告正文</Label>
              <Textarea value={content} onChange={(e) => setContent(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>附件（可选）</Label>
              <FileUploader value={attachments} onChange={setAttachments} maxFiles={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setComposeOpen(false)}>
              取消
            </Button>
            <Button onClick={handlePublish}>立即发布</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
