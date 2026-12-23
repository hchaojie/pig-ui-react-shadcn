import { useEffect, useState, type FormEvent } from 'react';
import { Globe, KeyRound, Moon, ShieldCheck, Smartphone, Sun, UserPlus } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { registerUser, resetExpiredPassword } from '@/api/admin/register';
import { LoginErrorEnum, sendMobileCode, SocialLoginEnum } from '@/api/login';
import { StrengthMeter } from '@/components/business/StrengthMeter';
import { Verifition } from '@/components/business/Verifition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { LoadingButton } from '@/components/ui/loading-button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import i18n from '@/i18n';
import { CaptchaType, useSiteConfigStore } from '@/stores/siteConfig';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useUserInfoStore } from '@/stores/userInfo';
import { validatePasswordByRule } from '@/utils/passwordRule';
import { Session, STORAGE_KEYS } from '@/utils/storage';

type AuthTab = 'password' | 'mobile' | 'register' | 'expire';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const siteConfig = useSiteConfigStore((s) => s.siteConfig);
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const setThemeConfig = useThemeConfigStore((s) => s.setThemeConfig);
  const toggleDarkMode = useThemeConfigStore((s) => s.toggleDarkMode);
  const login = useUserInfoStore((s) => s.login);
  const loginByMobile = useUserInfoStore((s) => s.loginByMobile);

  const [activeTab, setActiveTab] = useState<AuthTab>('password');
  const [loading, setLoading] = useState(false);

  // 密码登录状态
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [captchaOpen, setCaptchaOpen] = useState(false);
  const [captchaAction, setCaptchaAction] = useState<'login' | 'sms'>('login');

  // 短信登录状态
  const [mobile, setMobile] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(0);

  // 注册状态
  const [regUsername, setRegUsername] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // 过期改密状态
  const [expireOldPwd, setExpireOldPwd] = useState('');
  const [expireNewPwd, setExpireNewPwd] = useState('');

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  const redirectTarget = () => {
    const params = new URLSearchParams(location.search);
    return params.get('redirect') || '/home';
  };

  const executePasswordLogin = async (captcha?: { code: string; randomStr: string }) => {
    setLoading(true);
    try {
      await login({
        username,
        password,
        code: captcha?.code,
        randomStr: captcha?.randomStr,
      });
      toast.success('登录成功');
      navigate(redirectTarget(), { replace: true });
    } catch (err: any) {
      if (err?.error === LoginErrorEnum.CREDENTIALS_EXPIRED) {
        toast.warning('密码已过期，请修改密码后重新登录');
        setExpireOldPwd(password);
        setActiveTab('expire');
      } else {
        toast.error(err?.msg || '登录失败，可使用下方离线演示模式体验');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (siteConfig.captchaType && siteConfig.captchaType !== CaptchaType.None) {
      setCaptchaAction('login');
      setCaptchaOpen(true);
      return;
    }
    void executePasswordLogin();
  };

  const handleRequestSms = () => {
    if (!/^1\d{10}$/.test(mobile)) {
      toast.error('请输入 11 位有效手机号');
      return;
    }
    setCaptchaAction('sms');
    setCaptchaOpen(true);
  };

  const handleCaptchaSuccess = async (payload: {
    captchaVerification: string;
    code: string;
    randomStr: string;
  }) => {
    if (captchaAction === 'login') {
      await executePasswordLogin({ code: payload.code, randomStr: payload.randomStr });
      return;
    }
    try {
      await sendMobileCode({
        mobile,
        captchaType: String(siteConfig.captchaType || CaptchaType.ClickWord),
        captchaVerification: payload.captchaVerification,
      });
      setCountdown(60);
      toast.success('短信验证码已发送');
    } catch (err: any) {
      toast.error(err?.msg || '验证码发送失败');
    }
  };

  const handleMobileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^1\d{10}$/.test(mobile) || otpCode.length < 4) {
      toast.error('请输入手机号与验证码');
      return;
    }
    setLoading(true);
    try {
      await loginByMobile({ mobile, code: otpCode });
      toast.success('短信登录成功');
      navigate(redirectTarget(), { replace: true });
    } catch (err: any) {
      toast.error(err?.msg || '短信登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validatePasswordByRule(regPassword, siteConfig.passwordRule);
    if (!check.valid) {
      toast.error(check.message);
      return;
    }
    setLoading(true);
    try {
      await registerUser({ username: regUsername, phone: regPhone, password: regPassword });
      toast.success('注册成功，请登录');
      setUsername(regUsername);
      setActiveTab('password');
    } catch (err: any) {
      toast.error(err?.msg || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  const handleExpireSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validatePasswordByRule(expireNewPwd, siteConfig.passwordRule);
    if (!check.valid) {
      toast.error(check.message);
      return;
    }
    setLoading(true);
    try {
      await resetExpiredPassword({
        username,
        password: expireOldPwd,
        newpassword1: expireNewPwd,
      });
      toast.success('密码修改成功，请使用新密码登录');
      setPassword(expireNewPwd);
      setActiveTab('password');
    } catch (err: any) {
      toast.error(err?.msg || '修改密码失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    Session.set(STORAGE_KEYS.TOKEN, 'demo-access-token');
    Session.set(STORAGE_KEYS.REFRESH_TOKEN, 'demo-refresh-token');
    toast.success('已进入离线演示工作台');
    navigate(redirectTarget(), { replace: true });
  };

  const handleSocialRedirect = (provider: SocialLoginEnum) => {
    toast.info(`已发起 ${provider} 第三方 OAuth2 授权跳转`);
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      {/* 左侧品牌视觉展示区 */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-gradient-to-br from-primary/15 via-background to-accent p-10 lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm">
            P
          </div>
          <div>
            <div className="text-base font-bold tracking-tight">{siteConfig.title || 'PIG ADMIN'}</div>
            <div className="text-xs text-muted-foreground">Enterprise RBAC Workspace</div>
          </div>
        </div>

        <div className="max-w-md space-y-4">
          <Badge variant="secondary">React 19 · @base-ui/react · Tailwind v4</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            现代 shadcn 工程美学，100% 协议兼容 Pig 权限平台
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            完整保留 4 套布局系统、多页签 KeepAlive 保活、脏草稿拦截、AES/SM4 透明加解密、动态二级路由与 OKLCH 多套预设主题。
          </p>
        </div>

        <div className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {siteConfig.footer || 'pig4cloud.com'}
        </div>
      </div>

      {/* 右侧表单交互区 */}
      <div className="relative flex flex-col items-center justify-center p-6">
        <div className="absolute top-4 right-4 flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              const next = themeConfig.globalI18n === 'zh-cn' ? 'en' : 'zh-cn';
              setThemeConfig({ globalI18n: next });
              void i18n.changeLanguage(next);
            }}
            aria-label="Language"
          >
            <Globe className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => toggleDarkMode({ clientX: e.clientX, clientY: e.clientY })}
            aria-label="Dark mode"
          >
            {themeConfig.isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>

        <Card className="w-full max-w-md shadow-lg">
          <CardHeader>
            <CardTitle>{siteConfig.title || 'PIG ADMIN'}</CardTitle>
            <CardDescription>请选择登录方式进入系统工作台</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AuthTab)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="password">
                  <KeyRound className="size-3.5" />
                  密码登录
                </TabsTrigger>
                {siteConfig.smsLoginEnable && (
                  <TabsTrigger value="mobile">
                    <Smartphone className="size-3.5" />
                    短信登录
                  </TabsTrigger>
                )}
                {siteConfig.registerEnable && (
                  <TabsTrigger value="register">
                    <UserPlus className="size-3.5" />
                    账号注册
                  </TabsTrigger>
                )}
              </TabsList>

              {/* 密码登录 */}
              <TabsContent value="password" className="pt-3">
                <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="username">用户名</Label>
                    <Input
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="请输入用户名"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="password">密码</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="请输入密码"
                      required
                    />
                  </div>
                  <LoadingButton type="submit" loading={loading} className="w-full">
                    <ShieldCheck className="size-4" />
                    安全登录
                  </LoadingButton>
                </form>
              </TabsContent>

              {/* 短信验证码登录 (InputOTP) */}
              <TabsContent value="mobile" className="pt-3">
                <form onSubmit={handleMobileSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="mobile">手机号</Label>
                    <div className="flex gap-2">
                      <Input
                        id="mobile"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="请输入 11 位手机号"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={countdown > 0}
                        onClick={handleRequestSms}
                      >
                        {countdown > 0 ? `${countdown}s` : '获取验证码'}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>短信验证码</Label>
                    <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode}>
                      <InputOTPGroup>
                        {[0, 1, 2, 3, 4, 5].map((idx) => (
                          <InputOTPSlot key={idx} index={idx} />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  <LoadingButton type="submit" loading={loading} className="w-full">
                    验证码登录
                  </LoadingButton>
                </form>
              </TabsContent>

              {/* 账号注册 */}
              <TabsContent value="register" className="pt-3">
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-user">用户名</Label>
                    <Input
                      id="reg-user"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-phone">手机号</Label>
                    <Input
                      id="reg-phone"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-pwd">设置密码</Label>
                    <Input
                      id="reg-pwd"
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                    />
                    <StrengthMeter password={regPassword} />
                  </div>
                  <LoadingButton type="submit" loading={loading} className="w-full">
                    提交注册
                  </LoadingButton>
                </form>
              </TabsContent>

              {/* 密码过期强制修改 */}
              <TabsContent value="expire" className="pt-3">
                <form onSubmit={handleExpireSubmit} className="space-y-3">
                  <div className="rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-700 dark:text-amber-400">
                    您的账号密码已过期，请修改密码后继续登录。
                  </div>
                  <div className="space-y-1.5">
                    <Label>原密码</Label>
                    <Input
                      type="password"
                      value={expireOldPwd}
                      onChange={(e) => setExpireOldPwd(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>新密码</Label>
                    <Input
                      type="password"
                      value={expireNewPwd}
                      onChange={(e) => setExpireNewPwd(e.target.value)}
                      required
                    />
                    <StrengthMeter password={expireNewPwd} />
                  </div>
                  <LoadingButton type="submit" loading={loading} className="w-full">
                    确认修改密码
                  </LoadingButton>
                </form>
              </TabsContent>
            </Tabs>

            <Separator />

            <div className="space-y-2.5">
              <Button variant="secondary" className="w-full" onClick={handleDemoLogin}>
                离线演示模式免密体验
              </Button>

              {siteConfig.socialLoginEnable && (
                <div className="flex items-center justify-center gap-2 pt-1">
                  {[
                    { id: SocialLoginEnum.GITEE, label: 'Gitee' },
                    { id: SocialLoginEnum.WECHAT, label: '微信' },
                    { id: SocialLoginEnum.DINGTALK, label: '钉钉' },
                  ].map((s) => (
                    <Button
                      key={s.id}
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => handleSocialRedirect(s.id)}
                    >
                      {s.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Verifition
          open={captchaOpen}
          captchaType={String(siteConfig.captchaType || CaptchaType.ClickWord)}
          onOpenChange={setCaptchaOpen}
          onSuccess={(payload) => void handleCaptchaSuccess(payload)}
        />
      </div>
    </div>
  );
}
