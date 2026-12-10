import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ZodError } from 'zod';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { readPublicEnv } from '@/config/env';
import { useCopy } from '@/hooks/useCopy';
import { AccountError, sendEmailOtp } from '@/services/accountApi';
import type { AuthErrorCode } from '@/services/authErrors';
import { spacing } from '@/theme';
import { emailSchema, normalizeEmail, safeReturnTo } from '@/validation/auth';
import type { TranslationKey } from '@/i18n';

export function authMessageKey(code: AuthErrorCode): TranslationKey {
  switch (code) {
    case 'config':
      return 'auth.configMissing';
    case 'invalid-email':
      return 'auth.invalidEmail';
    case 'rate-limit':
      return 'auth.rateLimited';
    case 'invalid-code':
      return 'auth.invalidCode';
    case 'expired-code':
      return 'auth.expiredCode';
    case 'network':
      return 'auth.network';
    case 'schema':
      return 'auth.schema';
    default:
      return 'auth.generic';
  }
}

export function SignInScreen() {
  const t = useCopy();
  const params = useLocalSearchParams<{ returnTo?: string }>();
  const env = readPublicEnv();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const returnTo = safeReturnTo(params.returnTo);

  async function submit() {
    if (pending) {
      return;
    }
    setError(undefined);
    if (!env.supabaseConfigured) {
      setError(t(env.configurationError === 'secret-key' ? 'auth.configSecret' : 'auth.configMissing'));
      return;
    }
    const parsed = emailSchema.safeParse(normalizeEmail(email));
    if (!parsed.success) {
      setError(t('auth.invalidEmail'));
      return;
    }
    setPending(true);
    try {
      await sendEmailOtp(parsed.data);
      router.push({ pathname: '/verify-otp', params: { email: parsed.data, returnTo } });
    } catch (caught) {
      const code = caught instanceof AccountError ? caught.code : caught instanceof ZodError ? 'invalid-email' : 'generic';
      setError(t(authMessageKey(code === 'invalid-email' ? 'invalid-email' : code)));
    } finally {
      setPending(false);
    }
  }

  return (
    <ScreenContainer decoration="full" keyboardAvoiding>
      <AppHeader title={t('auth.signIn')} />
      <AppText tone="secondary">{t('auth.signInBody')}</AppText>
      {!env.supabaseConfigured ? (
        <AppText tone="error">
          {t(env.configurationError === 'secret-key' ? 'auth.configSecret' : 'auth.configMissing')}
        </AppText>
      ) : null}
      <AppInput
        label={t('auth.emailLabel')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        error={error}
        style={{ marginTop: spacing.lg }}
      />
      <AppButton label={pending ? t('common.loading') : t('auth.sendCode')} disabled={pending} onPress={() => void submit()} />
    </ScreenContainer>
  );
}
