import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Globe, Moon, Play, Sun } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { registerUser, resetExpiredPassword } from '@/api/admin/register';
import { LoginErrorEnum, SocialLoginEnum } from '@/api/login';
import { getMathCaptchaImageUrl } from '@/api/login/captcha';
import { BrandLogo } from '@/components/business/BrandLogo';
import { StrengthMeter } from '@/components/business/StrengthMeter';
import { Verifition } from '@/components/business/Verifition';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingButton } from '@/components/ui/loading-button';
import i18n from '@/i18n';
import { CaptchaType, useSiteConfigStore } from '@/stores/siteConfig';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useUserInfoStore } from '@/stores/userInfo';
import { validatePasswordByRule } from '@/utils/passwordRule';
import { Session, STORAGE_KEYS } from '@/utils/storage';
import { TechBackdropSvg } from '@/views/login/components/TechBackdropSvg';

type AuthMode = 'login' | 'register' | 'expire';

function DingTalkIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#0089FF" />
      <path
        d="M17.35 8.12c-.12-.28-.48-.44-.94-.32l-4.53 1.18c-.28.07-.56-.04-.7-.27L9.47 6.13c-.2-.31-.66-.34-.88-.05-.26.34-.15.86.17 1.24l1.94 2.34c.23.28.18.7-.12.91l-3.7 2.57c-.35.24-.34.77.02.98l3.73 2.13c.26.15.4.44.34.73l-.45 2.08c-.09.42.36.74.74.52l3.92-2.29c.23-.13.52-.12.74.02l1.28.82c.36.23.83-.05.8-.48l-.21-3.13c-.02-.28.1-.55.31-.73l1.39-1.18c.32-.27.27-.78-.1-.97l-1.6-.83c-.26-.14-.38-.44-.27-.71l.23-.58c.1-.26.07-.55-.4-.5z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function WeComIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="#2A7BF6" />
      <path
        d="M6.8 9.2c0-2.05 2.15-3.7 4.8-3.7s4.8 1.65 4.8 3.7c0 2.04-2.15 3.7-4.8 3.7-.57 0-1.12-.08-1.63-.23l-1.92.95.46-1.66C7.42 11.27 6.8 10.29 6.8 9.2z"
        fill="#FFFFFF"
      />
      <path
        d="M11.6 14.3c0-1.65 1.78-3 3.98-3 2.2 0 3.97 1.35 3.97 3 0 .88-.51 1.68-1.32 2.23l.37 1.35-1.56-.77c-.45.12-.94.19-1.46.19-2.2 0-3.98-1.35-3.98-3z"
        fill="#7CE69B"
      />
      <circle cx="10" cy="8.9" r="0.85" fill="#2A7BF6" />
      <circle cx="13.2" cy="8.9" r="0.85" fill="#2A7BF6" />
      <circle cx="14.3" cy="14.1" r="0.7" fill="#1C5ED6" />
      <circle cx="16.9" cy="14.1" r="0.7" fill="#1C5ED6" />
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const siteConfig = useSiteConfigStore((s) => s.siteConfig);
  const themeConfig = useThemeConfigStore((s) => s.themeConfig);
  const setThemeConfig = useThemeConfigStore((s) => s.setThemeConfig);
  const toggleDarkMode = useThemeConfigStore((s) => s.toggleDarkMode);
  const login = useUserInfoStore((s) => s.login);

  const [mode, setMode] = useState<AuthMode>('login');
  const [loading, setLoading] = useState(false);

  // 密码登录状态
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaOpen, setCaptchaOpen] = useState(false);

  // 后端数学图形验证码状态（captchaType === 'math'）
  const [mathCode, setMathCode] = useState('');
  const [mathRandomStr, setMathRandomStr] = useState('');
  const [mathImgSrc, setMathImgSrc] = useState('');

  const captchaType = String(siteConfig.captchaType || CaptchaType.ClickWord);
  const isMathCaptcha = captchaType === CaptchaType.Math;
  const isBehavioralCaptcha =
    Boolean(captchaType) && captchaType !== CaptchaType.None && captchaType !== CaptchaType.Math;

  const refreshMathCaptcha = useCallback(() => {
    const nextStr = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    setMathRandomStr(nextStr);
    setMathCode('');
    setMathImgSrc(getMathCaptchaImageUrl(nextStr));
  }, []);

  useEffect(() => {
    if (isMathCaptcha) {
      refreshMathCaptcha();
    }
  }, [isMathCaptcha, refreshMathCaptcha]);

  // 注册状态
  const [regUsername, setRegUsername] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // 忘记/过期改密状态
  const [expireOldPwd, setExpireOldPwd] = useState('');
  const [expireNewPwd, setExpireNewPwd] = useState('');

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
      if (
        err?.data === LoginErrorEnum.CREDENTIALS_EXPIRED ||
        err?.error === LoginErrorEnum.CREDENTIALS_EXPIRED
      ) {
        toast.warning('密码已过期，请修改密码后重新登录');
        setExpireOldPwd(password);
        setMode('expire');
      } else {
        toast.error(err?.msg || '登录失败，可使用下方离线演示模式体验');
      }
      if (isMathCaptcha) {
        refreshMathCaptcha();
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isBehavioralCaptcha) {
      setCaptchaOpen(true);
      return;
    }
    if (isMathCaptcha) {
      if (!mathCode.trim()) {
        toast.error('请输入图形验证码');
        return;
      }
      void executePasswordLogin({ code: mathCode.trim(), randomStr: mathRandomStr });
      return;
    }
    void executePasswordLogin();
  };

  const handleCaptchaSuccess = async (payload: { captchaVerification: string }) => {
    await executePasswordLogin({
      code: payload.captchaVerification,
      randomStr: captchaType,
    });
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
      setMode('login');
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
      setMode('login');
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

  const handleSocialRedirect = (provider: SocialLoginEnum, label: string) => {
    toast.info(`已发起 ${label} (${provider}) 第三方 OAuth2 授权登录`);
  };

  const appTitle = siteConfig.title || 'STELLAR ADMIN';

  return (
    <div className="grid min-h-screen bg-sidebar lg:grid-cols-2">
      {/* 左侧星辰视觉区：顶部 Logo + STELLAR ADMIN，居中缩放双层四角星，底部极简 Slogan */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border/60 bg-background lg:flex">
        <TechBackdropSvg className="pointer-events-none absolute inset-0 size-full text-foreground" />
        <div className="relative z-10 flex items-center gap-2.5 self-start p-8">
          <BrandLogo size="lg" />
          <span className="text-base font-bold tracking-tight text-foreground">{appTitle}</span>
        </div>
        <div className="relative z-10 px-8 pb-8 text-center">
          <p className="text-sm tracking-wide text-muted-foreground/85">
            以简驭繁，为现代团队打造的企业级管理平台
          </p>
        </div>
      </div>

      {/* 右侧居中双层质感登录卡片 */}
      <div className="relative flex flex-col items-center justify-center p-6">
        {/* 右上角语言与暗黑模式快捷切换 */}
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

        {/* 居中双层质感登录卡片 */}
        <div className="w-full max-w-[400px] overflow-hidden rounded-2xl border border-border/80 bg-muted/45 shadow-lg">
        {/* 上层主表单白色卡片 */}
        <div className="rounded-b-2xl border-b border-border/70 bg-card px-8 pt-8 pb-7 shadow-xs">
          {/* 标题区 */}
          <div className="mb-6 text-center">
            <h1 className="text-lg font-bold tracking-tight text-foreground">
              {mode === 'login' && `登录 ${appTitle}`}
              {mode === 'register' && `注册 ${appTitle} 账号`}
              {mode === 'expire' && '修改密码'}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {mode === 'login' && '欢迎回来，请登录您的账号'}
              {mode === 'register' && '填写下方信息创建您的账号'}
              {mode === 'expire' && '请验证原密码并设置新密码'}
            </p>
          </div>

          {/* 登录模式 */}
          {mode === 'login' && (
            <div className="space-y-5">
              {/* 钉钉 + 企业微信第三方登录 */}
              {siteConfig.socialLoginEnable && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9 gap-2 rounded-lg border-border/80 bg-background font-medium shadow-2xs hover:bg-muted/60"
                      onClick={() => handleSocialRedirect(SocialLoginEnum.DINGTALK, '钉钉')}
                    >
                      <DingTalkIcon className="size-4 shrink-0" />
                      <span>钉钉</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9 gap-2 rounded-lg border-border/80 bg-background font-medium shadow-2xs hover:bg-muted/60"
                      onClick={() => handleSocialRedirect(SocialLoginEnum.WEIXIN_CP, '企业微信')}
                    >
                      <WeComIcon className="size-4 shrink-0" />
                      <span>企业微信</span>
                    </Button>
                  </div>

                  {/* or 分割线 */}
                  <div className="relative flex items-center justify-center">
                    <div className="w-full border-t border-border/70" />
                    <span className="bg-card px-3 text-xs text-muted-foreground">or</span>
                    <div className="w-full border-t border-border/70" />
                  </div>
                </>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="username" className="text-[13px] font-medium text-foreground">
                    用户名
                  </Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="请输入用户名"
                    className="h-9 rounded-lg bg-primary/5 dark:bg-input/30"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-[13px] font-medium text-foreground">
                      密码
                    </Label>
                    {siteConfig.resetPassword && (
                      <button
                        type="button"
                        onClick={() => setMode('expire')}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        忘记密码？
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="请输入密码"
                      className="h-9 rounded-lg bg-primary/5 pr-9 dark:bg-input/30"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? '隐藏密码' : '显示密码'}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                {/* 后端数学图形验证码（captchaType === 'math' 时展示） */}
                {isMathCaptcha && (
                  <div className="space-y-1.5">
                    <Label htmlFor="math-code" className="text-[13px] font-medium text-foreground">
                      验证码
                    </Label>
                    <div className="flex items-center gap-2.5">
                      <Input
                        id="math-code"
                        maxLength={4}
                        value={mathCode}
                        onChange={(e) => setMathCode(e.target.value)}
                        placeholder="请输入验证码"
                        className="h-9 flex-1 rounded-lg bg-primary/5 dark:bg-input/30"
                        required
                      />
                      {mathImgSrc && (
                        <img
                          src={mathImgSrc}
                          alt="验证码"
                          onClick={refreshMathCaptcha}
                          title="点击刷新验证码"
                          className="h-9 w-[112px] shrink-0 cursor-pointer rounded-lg border border-border object-cover"
                        />
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <LoadingButton
                    type="submit"
                    loading={loading}
                    className="h-9 w-full rounded-lg font-medium shadow-xs"
                  >
                    <span>继续登录</span>
                    <Play className="size-2.5 fill-current" />
                  </LoadingButton>

                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 w-full rounded-lg text-xs text-muted-foreground hover:text-foreground"
                    onClick={handleDemoLogin}
                  >
                    离线演示模式免密体验
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* 注册模式 */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="reg-user">用户名</Label>
                <Input
                  id="reg-user"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="h-9"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-phone">手机号</Label>
                <Input
                  id="reg-phone"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="请输入 11 位手机号"
                  className="h-9"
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
                  placeholder="请设置登录密码"
                  className="h-9"
                  required
                />
                <StrengthMeter password={regPassword} />
              </div>
              <LoadingButton type="submit" loading={loading} className="mt-1 h-9 w-full rounded-lg">
                提交注册
              </LoadingButton>
            </form>
          )}

          {/* 修改/重置密码模式 */}
          {mode === 'expire' && (
            <form onSubmit={handleExpireSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="expire-user">用户名</Label>
                <Input
                  id="expire-user"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-9"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expire-old">原密码</Label>
                <Input
                  id="expire-old"
                  type="password"
                  value={expireOldPwd}
                  onChange={(e) => setExpireOldPwd(e.target.value)}
                  className="h-9"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expire-new">新密码</Label>
                <Input
                  id="expire-new"
                  type="password"
                  value={expireNewPwd}
                  onChange={(e) => setExpireNewPwd(e.target.value)}
                  className="h-9"
                  required
                />
                <StrengthMeter password={expireNewPwd} />
              </div>
              <LoadingButton type="submit" loading={loading} className="mt-1 h-9 w-full rounded-lg">
                确认修改密码
              </LoadingButton>
            </form>
          )}
        </div>

        {/* 底部柔和提示条（对齐截图 Don't have an account? Sign up） */}
        {(mode !== 'login' || siteConfig.registerEnable) && (
          <div className="px-8 py-4 text-center text-sm text-muted-foreground">
            {mode === 'login' ? (
              <>
                还没有账号？{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-medium text-primary hover:underline"
                >
                  立即注册
                </button>
              </>
            ) : (
              <>
                已有账号？{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="font-medium text-primary hover:underline"
                >
                  返回登录
                </button>
              </>
            )}
          </div>
        )}
      </div>

        {isBehavioralCaptcha && (
          <Verifition
            open={captchaOpen}
            captchaType={captchaType}
            onOpenChange={setCaptchaOpen}
            onSuccess={(payload) => void handleCaptchaSuccess(payload)}
          />
        )}
      </div>
    </div>
  );
}
