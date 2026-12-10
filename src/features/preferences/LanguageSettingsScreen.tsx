import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { LanguagePicker } from '@/features/preferences/LanguagePicker';
import { useCopy } from '@/hooks/useCopy';
import { spacing } from '@/theme';

export function LanguageSettingsScreen() {
  const t = useCopy();
  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('language.title')} />
      <AppText variant="body" tone="secondary">
        {t('language.body')}
      </AppText>
      <View style={styles.picker}>
        <LanguagePicker />
      </View>
      <AppText variant="caption" tone="secondary">
        {t('common.savedOnDevice')}
      </AppText>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  picker: {
    marginVertical: spacing.xl,
  },
});
