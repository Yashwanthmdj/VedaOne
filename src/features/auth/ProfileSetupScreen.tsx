import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { authMessageKey } from '@/features/auth/SignInScreen';
import { useCopy } from '@/hooks/useCopy';
import { AccountError, decidePreferences, loadProfile, saveDisplayName } from '@/services/accountApi';
import { displayNameSchema, safeReturnTo } from '@/validation/auth';

export function ProfileSetupScreen() {
  const t = useCopy();
  const params = useLocalSearchParams<{ mode?: string; returnTo?: string }>();
  const mode = params.mode === 'choice' ? 'choice' : 'name';
  const returnTo = safeReturnTo(params.returnTo);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);

  async function choose(choice: 'server' | 'device') {
    if (pending) {
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await decidePreferences(choice);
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

  async function save() {
    if (pending) {
      return;
    }
    const parsed = displayNameSchema.safeParse(name);
    if (!parsed.success) {
      setError(t('auth.generic'));
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await saveDisplayName(parsed.data);
      router.replace(returnTo);
    } catch (caught) {
      setError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
    } finally {
      setPending(false);
    }
  }

  return (
    <ScreenContainer decoration="quiet" keyboardAvoiding>
      <AppHeader title={mode === 'choice' ? t('auth.preferenceChoiceTitle') : t('auth.profileTitle')} showBack={false} />
      <AppText tone="secondary">{mode === 'choice' ? t('auth.preferenceChoiceBody') : t('auth.profileBody')}</AppText>
      {mode === 'name' ? (
        <AppInput label={t('auth.displayName')} value={name} onChangeText={setName} autoComplete="name" error={error} />
      ) : error ? (
        <AppText tone="error">{error}</AppText>
      ) : null}
      {mode === 'choice' ? (
        <>
          <AppButton label={t('auth.keepAccount')} disabled={pending} onPress={() => void choose('server')} />
          <AppButton variant="secondary" label={t('auth.useDevice')} disabled={pending} onPress={() => void choose('device')} />
        </>
      ) : (
        <AppButton label={pending ? t('common.loading') : t('auth.saveProfile')} disabled={pending} onPress={() => void save()} />
      )}
    </ScreenContainer>
  );
}
