import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { SocialLoginEnum } from '@/api/login';
import { useUserInfoStore } from '@/stores/userInfo';

export default function AuthRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  const loginBySocial = useUserInfoStore((s) => s.loginBySocial);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const state = (params.get('state') as SocialLoginEnum) || SocialLoginEnum.GITEE;
    const code = params.get('code');

    if (!code) {
      navigate('/login', { replace: true });
      return;
    }

    void loginBySocial(state, code)
      .then(() => {
        toast.success('第三方账号登录成功');
        navigate('/home', { replace: true });
      })
      .catch((err: any) => {
        toast.error(err?.msg || '第三方登录失败');
        navigate('/login', { replace: true });
      });
  }, [location.search, loginBySocial, navigate]);

  return (
    <div className="flex h-screen items-center justify-center bg-background text-sm text-muted-foreground">
      正在完成第三方授权登录...
    </div>
  );
}
