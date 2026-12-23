import { useState } from 'react';
import { toast } from 'sonner';
import { PageContainer } from '@/components/layout/page-container';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUserInfoStore } from '@/stores/userInfo';
import { useTabDraft } from '@/stores/workspaceTabs';

export default function PersonalPage() {
  const userInfos = useUserInfoStore((s) => s.userInfos);
  const [nickname, setNickname] = useState(userInfos.userName || 'admin');
  const [phone, setPhone] = useState('13800138000');
  const [dirty, setDirty] = useState(false);

  useTabDraft(dirty);

  return (
    <PageContainer pageTitle="个人中心" pageDescription="管理个人账号资料与安全设置">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="items-center text-center">
            <Avatar size="lg">
              <AvatarFallback>{(userInfos.userName || 'A').slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
            <CardTitle className="mt-2">{userInfos.userName || 'admin'}</CardTitle>
            <CardDescription>{userInfos.deptName || '系统管理部'}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap justify-center gap-1.5">
            {(userInfos.roles.length ? userInfos.roles : ['ROLE_ADMIN']).map((role) => (
              <Badge key={role} variant="secondary">
                {role}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>基础资料</CardTitle>
            <CardDescription>修改表单后将自动激活多页签脏草稿保护</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>用户名</Label>
              <Input
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setDirty(true);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label>手机号</Label>
              <Input
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setDirty(true);
                }}
              />
            </div>
            <Button
              onClick={() => {
                setDirty(false);
                toast.success('个人资料已保存');
              }}
            >
              保存更改
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
