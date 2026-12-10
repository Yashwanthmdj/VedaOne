import { AppCard } from '@/components/ui/AppCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useCopy } from '@/hooks/useCopy';

export function AstrologyScreen() {
  const t = useCopy();
  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('astrology.title')} />
      <AppCard>
        <AppText variant="label" tone="brand">
          {t('common.pending')}
        </AppText>
        <AppText tone="secondary">{t('astrology.body')}</AppText>
      </AppCard>
    </ScreenContainer>
  );
}
