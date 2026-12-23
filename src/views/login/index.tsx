import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingButton } from '@/components/ui/loading-button';
import { useSiteConfigStore } from '@/stores/siteConfig';
import { useUserInfoStore } from '@/stores/userInfo';
import { Session, STORAGE_KEYS } from '@/utils/storage';

export default function LoginPage() {
  const navigate = useNavigate();
  const siteConfig = useSiteConfigStore((s) => s.siteConfig);
  const login = useUserInfoStore((s) => s.login);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ username, password });
      toast.success('登录成功');
      navigate('/home', { replace: true });
    } catch (err: any) {
      toast.error(err?.msg || '登录失败，可使用下方离线演示登录');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    Session.set(STORAGE_KEYS.TOKEN, 'demo-access-token');
    Session.set(STORAGE_KEYS.REFRESH_TOKEN, 'demo-refresh-token');
    toast.success('已进入演示工作台');
    navigate('/home', { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle>{siteConfig.title || 'PIG ADMIN'}</CardTitle>
          <CardDescription>登录企业级 RBAC 管理平台</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-username">账号</Label>
              <Input
                id="login-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password">密码</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <LoadingButton type="submit" loading={loading} className="w-full">
              登录
            </LoadingButton>
            <Button type="button" variant="outline" className="w-full" onClick={handleDemoLogin}>
              离线演示模式免密进入
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
