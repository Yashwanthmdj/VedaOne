import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { CountryCityPicker } from '@/features/preferences/CountryCityPicker';
import { useCopy } from '@/hooks/useCopy';
import { spacing } from '@/theme';
import { StyleSheet } from 'react-native';

export function LocationSettingsScreen() {
  const t = useCopy();
  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('location.title')} />
      <AppText variant="body" tone="secondary">
        {t('location.body')}
      </AppText>
      <AppText variant="caption" tone="secondary" style={styles.note}>
        {t('preferences.previewNote')}
      </AppText>
      <CountryCityPicker />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  note: {
    marginVertical: spacing.lg,
  },
});
