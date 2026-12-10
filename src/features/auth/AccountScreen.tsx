import { useEffect, useState } from 'react';
import { router } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useAuth } from '@/features/auth/AuthProvider';
import { authMessageKey } from '@/features/auth/SignInScreen';
import { useCopy } from '@/hooks/useCopy';
import { AccountError, loadProfile, uploadAvatar } from '@/services/accountApi';
import { AVATAR_MAX_BYTES, AVATAR_MIME_TYPES } from '@/validation/auth';

export function AccountScreen() {
  const t = useCopy();
  const { session } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!session) {
      return;
    }
    let mounted = true;
    void loadProfile()
      .then((profile) => {
        if (!mounted) {
          return;
        }
        setName(profile.displayName);
        setEmail(profile.email);
        setVerified(profile.emailVerified);
      })
      .catch((caught) => {
        if (mounted) {
          setError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
        }
      });
    return () => {
      mounted = false;
    };
  }, [session, t]);

  async function choosePhoto() {
    if (pending) {
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      const ImagePicker = await import('expo-image-picker');
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError(t('auth.generic'));
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (result.canceled || !result.assets[0]) {
        return;
      }
      const asset = result.assets[0];
      const contentType = asset.mimeType ?? 'image/jpeg';
      if (!AVATAR_MIME_TYPES.includes(contentType as (typeof AVATAR_MIME_TYPES)[number])) {
        setError(t('auth.generic'));
        return;
      }
      const response = await fetch(asset.uri);
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength > AVATAR_MAX_BYTES) {
        setError(t('auth.generic'));
        return;
      }
      await uploadAvatar(bytes, contentType);
    } catch (caught) {
      setError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'network')));
    } finally {
      setPending(false);
    }
  }

  if (!session) {
    return (
      <ScreenContainer decoration="quiet">
        <AppHeader title={t('account.title')} />
        <AppText tone="secondary">{t('profile.accountReady')}</AppText>
        <AppButton label={t('profile.signIn')} onPress={() => router.push({ pathname: '/sign-in', params: { returnTo: '/account' } })} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('account.title')} />
      <AppText tone="secondary">{t('account.purpose')}</AppText>
      <AppCard tone="elevated">
        <AppText variant="heading">{name || t('profile.guestTitle')}</AppText>
        <AppText tone="secondary">{t('account.email')}</AppText>
        <AppText>{email}</AppText>
        <AppText variant="caption" tone="muted">
          {verified ? t('account.verified') : t('account.unverified')}
        </AppText>
      </AppCard>
      <AppText variant="caption" tone="secondary">
        {t('account.photoHint')}
      </AppText>
      <AppButton
        variant="secondary"
        label={pending ? t('common.loading') : t('account.photo')}
        disabled={pending}
        onPress={() => void choosePhoto()}
      />
      {error ? <AppText tone="error">{error}</AppText> : null}
      <AppButton variant="secondary" label={t('auth.signOut')} onPress={() => router.push('/sign-out')} />
      <AppButton variant="ghost" label={t('auth.deleteTitle')} onPress={() => router.push('/delete-account')} />
    </ScreenContainer>
  );
}
