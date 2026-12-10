import { useEffect, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { OtpField } from '@/features/auth/OtpField';
import { authMessageKey } from '@/features/auth/SignInScreen';
import { VerificationEmblem } from '@/features/auth/VerificationEmblem';
import { useCopy } from '@/hooks/useCopy';
import { useMotionEnabled } from '@/hooks/useMotionEnabled';
import { readPublicEnv } from '@/config/env';
import { AccountError, decidePreferences, loadProfile, sendEmailOtp, verifyEmailOtp } from '@/services/accountApi';
import { spacing } from '@/theme';
import { lightImpact } from '@/utils/haptics';
import { canResendOtp, canSubmitOtp, RESEND_COOLDOWN_SECONDS, safeReturnTo } from '@/validation/auth';

export function VerifyOtpScreen() {
  const t = useCopy();
  const motionEnabled = useMotionEnabled();
  const params = useLocalSearchParams<{ email?: string; returnTo?: string }>();
  const email = typeof params.email === 'string' ? params.email : '';
  const returnTo = safeReturnTo(params.returnTo);
  const length = readPublicEnv().EXPO_PUBLIC_SUPABASE_OTP_LENGTH;
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const lock = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = setTimeout(() => setCooldown((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (error) {
      void lightImpact();
    }
  }, [error]);

  function showError(message: string) {
    setNotice(undefined);
    setError(message);
  }

  async function verify() {
    if (lock.current || !canSubmitOtp(code, length, pending)) {
      return;
    }
    lock.current = true;
    setPending(true);
    setError(undefined);
    try {
      await verifyEmailOtp(email, code);
      setSucceeded(true);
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
      showError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  async function resend() {
    if (lock.current || !canResendOtp(cooldown, pending)) {
      return;
    }
    lock.current = true;
    setPending(true);
    setError(undefined);
    try {
      await sendEmailOtp(email);
      setCode('');
      setNotice(t('auth.latestCode'));
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (caught) {
      showError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  const tone = error ? 'error' : succeeded ? 'success' : 'idle';
  const errorMotion = motionEnabled ? FadeIn.duration(180) : undefined;

  return (
    <ScreenContainer decoration="full" keyboardAvoiding>
      <VerificationEmblem tone={tone} />
      <AppHeader title={t('auth.otpTitle')} />
      <AppText tone="secondary">{t('auth.otpBody', { email, length })}</AppText>
      <OtpField
        value={code}
        length={length}
        onChange={(next) => {
          setCode(next);
          setError(undefined);
        }}
        onOverflow={() => showError(t('auth.codeTooLong', { length }))}
        accessibilityLabel={t('auth.otpTitle')}
      />
      {notice && !error ? (
        <Animated.View entering={errorMotion} exiting={motionEnabled ? FadeOut.duration(120) : undefined}>
          <AppText variant="caption" tone="secondary">
            {notice}
          </AppText>
        </Animated.View>
      ) : null}
      {error ? (
        <Animated.View entering={errorMotion} exiting={motionEnabled ? FadeOut.duration(120) : undefined}>
          <AppText tone="error">{error}</AppText>
        </Animated.View>
      ) : null}
      <AppButton
        label={pending ? t('common.loading') : t('auth.verify')}
        disabled={!canSubmitOtp(code, length, pending)}
        onPress={() => void verify()}
      />
      <AppButton
        variant="secondary"
        label={cooldown > 0 ? t('auth.resendWait', { seconds: cooldown }) : t('auth.resend')}
        disabled={!canResendOtp(cooldown, pending)}
        onPress={() => void resend()}
      />
      <AppButton variant="ghost" label={t('auth.changeEmail')} onPress={() => router.back()} />
      <AppText variant="caption" tone="muted" style={{ marginTop: spacing.sm }}>
        {t('auth.latestCode')}
      </AppText>
    </ScreenContainer>
  );
}
