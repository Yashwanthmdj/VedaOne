import { useState } from 'react';
import { router } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useCopy } from '@/hooks/useCopy';
import { queryClient } from '@/services/queryClient';
import { signOutAccount } from '@/services/accountApi';
import { useGuestStore } from '@/state/guestStore';

export function SignOutScreen() {
  const t = useCopy();
  const [pending, setPending] = useState(false);

  async function confirm() {
    if (pending) {
      return;
    }
    setPending(true);
    try {
      await signOutAccount();
    } finally {
      queryClient.clear();
      useGuestStore.getState().clearPrivateGuestData();
      setPending(false);
      router.replace('/home');
    }
  }

  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('auth.signOutTitle')} />
      <AppText tone="secondary">{t('auth.signOutBody')}</AppText>
      <AppButton label={pending ? t('common.loading') : t('auth.signOutConfirm')} disabled={pending} onPress={() => void confirm()} />
      <AppButton variant="secondary" label={t('auth.cancel')} onPress={() => router.back()} />
    </ScreenContainer>
  );
}
