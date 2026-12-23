import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useThemeConfigStore } from '@/stores/themeConfig';
import { useUserInfoStore } from '@/stores/userInfo';

export function LockScreen() {
  const { t } = useTranslation();
  const isLockScreen = useThemeConfigStore((s) => s.themeConfig.isLockScreen);
  const setThemeConfig = useThemeConfigStore((s) => s.setThemeConfig);
  const userName = useUserInfoStore((s) => s.userInfos.userName || 'admin');
  const [password, setPassword] = useState('');

  if (!isLockScreen) return null;

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setPassword('');
    setThemeConfig({ isLockScreen: false });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md">
      <Card className="w-full max-w-sm shadow-xl">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="size-6" />
          </div>
          <CardTitle>{userName}</CardTitle>
          <CardDescription>{t('nav.lockScreenDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUnlock} className="space-y-3">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('nav.unlockPlaceholder')}
              autoFocus
            />
            <Button type="submit" className="w-full">
              {t('nav.unlock')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
