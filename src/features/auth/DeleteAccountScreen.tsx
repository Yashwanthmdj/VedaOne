import { useState } from 'react';
import { router } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useAuth } from '@/features/auth/AuthProvider';
import { OtpField } from '@/features/auth/OtpField';
import { authMessageKey } from '@/features/auth/SignInScreen';
import { useCopy } from '@/hooks/useCopy';
import { readPublicEnv } from '@/config/env';
import { AccountError, deleteOwnAccount, sendEmailOtp, signOutAccount, verifyEmailOtp } from '@/services/accountApi';
import { queryClient } from '@/services/queryClient';
import { useGuestStore } from '@/state/guestStore';

export function DeleteAccountScreen() {
  const t = useCopy();
  const { session } = useAuth();
  const length = readPublicEnv().EXPO_PUBLIC_SUPABASE_OTP_LENGTH;
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const email = session?.user.email ?? '';

  async function send() {
    if (pending || !email) {
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await sendEmailOtp(email);
      setSent(true);
    } catch (caught) {
      setError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
    } finally {
      setPending(false);
    }
  }

  async function confirm() {
    if (pending || code.length !== length) {
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await verifyEmailOtp(email, code);
      await deleteOwnAccount();
      await signOutAccount().catch(() => undefined);
      queryClient.clear();
      useGuestStore.getState().clearPrivateGuestData();
      router.replace('/home');
    } catch (caught) {
      setError(t(caught instanceof AccountError ? authMessageKey(caught.code) : 'auth.deleteFailed'));
    } finally {
      setPending(false);
    }
  }

  return (
    <ScreenContainer decoration="quiet" keyboardAvoiding>
      <AppHeader title={t('auth.deleteTitle')} />
      <AppText tone="secondary">{t('auth.deleteBody')}</AppText>
      {error ? <AppText tone="error">{error}</AppText> : null}
      {sent ? (
        <>
          <OtpField
            value={code}
            length={length}
            onChange={(next) => {
              setCode(next);
              setError(undefined);
            }}
            onOverflow={() => setError(t('auth.codeTooLong', { length }))}
            accessibilityLabel={t('auth.otpTitle')}
          />
          <AppButton
            label={pending ? t('common.loading') : t('auth.deleteAction')}
            disabled={pending || code.length !== length}
            onPress={() => void confirm()}
          />
        </>
      ) : (
        <AppButton label={pending ? t('common.loading') : t('auth.deleteSend')} disabled={pending || !email} onPress={() => void send()} />
      )}
      <AppButton variant="secondary" label={t('auth.cancel')} onPress={() => router.back()} />
    </ScreenContainer>
  );
}
