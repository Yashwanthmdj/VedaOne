import { useEffect, useState } from 'react';

import { AppCard } from '@/components/ui/AppCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useAuth } from '@/features/auth/AuthProvider';
import { authMessageKey } from '@/features/auth/SignInScreen';
import { useCopy } from '@/hooks/useCopy';
import { AccountError, listOwnPriestApplications } from '@/services/accountApi';

export function PriestStatusScreen() {
  const t = useCopy();
  const { session } = useAuth();
  const [rows, setRows] = useState<{ id: string; status: string; fullName: string }[]>([]);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (!session) {
      return;
    }
    let mounted = true;
    void listOwnPriestApplications()
      .then((applications) => {
        if (mounted) {
          setRows(applications);
        }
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

  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('priest.statusTitle')} />
      <AppText tone="secondary">{t('priest.notPublished')}</AppText>
      {error ? <AppText tone="error">{error}</AppText> : null}
      {!session ? <AppText>{t('priest.needAccount')}</AppText> : null}
      {session && rows.length === 0 && !error ? <EmptyState title={t('priest.statusTitle')} body={t('priest.applyBody')} /> : null}
      {rows.map((row) => (
        <AppCard key={row.id} tone="elevated">
          <AppText variant="label">{row.fullName}</AppText>
          <AppText tone="secondary">{row.status}</AppText>
        </AppCard>
      ))}
    </ScreenContainer>
  );
}
