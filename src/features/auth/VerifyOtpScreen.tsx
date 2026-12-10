import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { OtpField } from '@/features/auth/OtpField';
import { authMessageKey } from '@/features/auth/SignInScreen';
import { useCopy } from '@/hooks/useCopy';
import { readPublicEnv } from '@/config/env';
import { AccountError, decidePreferences, loadProfile, sendEmailOtp, verifyEmailOtp } from '@/services/accountApi';
import { spacing } from '@/theme';
import { RESEND_COOLDOWN_SECONDS, safeReturnTo } from '@/validation/auth';

export function VerifyOtpScreen() {
  const t = useCopy();
  const params = useLocalSearchParams<{ email?: string; returnTo?: string }>();
  const email = typeof params.email === 'string' ? params.email : '';
  const returnTo = safeReturnTo(params.returnTo);
  const length = readPublicEnv().EXPO_PUBLIC_SUPABASE_OTP_LENGTH;
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = setTimeout(() => setCooldown((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function verify() {
    if (pending || code.length !== length) {
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await verifyEmailOtp(email, code);
      const decision = await decidePreferences();
      if (decision === 'ask') {
        router.replace({ pathname: '/profile-setup', params: { mode: 'choice', returnTo } });
        return;
      }
      const profile = await loadProfile();
      if (!profile.displayName) {
        router.replace({ pathname: '/profile-setup', params: { mode: 'name', returnTo } });
        return;
      }
      router.replace(returnTo);
    } catch (caught) {
      setError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    if (cooldown > 0 || pending) {
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await sendEmailOtp(email);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (caught) {
      setError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
    } finally {
      setPending(false);
    }
  }

  return (
    <ScreenContainer decoration="full" keyboardAvoiding>
      <AppHeader title={t('auth.otpTitle')} />
      <AppText tone="secondary">{t('auth.otpBody', { email })}</AppText>
      <OtpField value={code} length={length} onChange={setCode} accessibilityLabel={t('auth.otpTitle')} />
      {error ? <AppText tone="error">{error}</AppText> : null}
      <AppButton
        label={pending ? t('common.loading') : t('auth.verify')}
        disabled={pending || code.length !== length}
        onPress={() => void verify()}
      />
      <AppButton
        variant="secondary"
        label={cooldown > 0 ? t('auth.resendWait', { seconds: cooldown }) : t('auth.resend')}
        disabled={cooldown > 0 || pending}
        onPress={() => void resend()}
      />
      <AppButton variant="ghost" label={t('auth.changeEmail')} onPress={() => router.back()} />
      <AppText variant="caption" tone="muted" style={{ marginTop: spacing.sm }}>
        {t('auth.signInBody')}
      </AppText>
    </ScreenContainer>
  );
}
