import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { CountryCityPicker } from '@/features/preferences/CountryCityPicker';
import { LanguagePicker } from '@/features/preferences/LanguagePicker';
import { TraditionPicker } from '@/features/preferences/TraditionPicker';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { spacing } from '@/theme';
import { router } from 'expo-router';

export function PreferencesScreen() {
  const t = useCopy();
  const cityId = useGuestStore((state) => state.cityId);

  return (
    <ScreenContainer decoration="quiet">
      <AppText variant="title" accessibilityRole="header">
        {t('preferences.title')}
      </AppText>
      <AppText variant="body" tone="secondary">
        {t('preferences.subtitle')}
      </AppText>
      <View style={styles.block}>
        <CountryCityPicker />
      </View>
      <AppText variant="caption" tone="secondary">
        {t('preferences.previewNote')}
      </AppText>
      <View style={styles.block}>
        <AppText variant="label">{t('preferences.language')}</AppText>
        <LanguagePicker />
      </View>
      <View style={styles.block}>
        <AppText variant="label">{t('preferences.traditions')}</AppText>
        <AppText variant="caption" tone="secondary">
          {t('preferences.traditionsHint')}
        </AppText>
        <TraditionPicker />
      </View>
      <AppButton
        label={t('preferences.continue')}
        disabled={!cityId}
        accessibilityLabel={cityId ? t('preferences.continue') : t('preferences.chooseCity')}
        onPress={() => router.dismissTo('/home')}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
});
