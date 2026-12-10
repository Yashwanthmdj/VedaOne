import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { TraditionPicker } from '@/features/preferences/TraditionPicker';
import { useCopy } from '@/hooks/useCopy';
import { spacing } from '@/theme';

export function TraditionSettingsScreen() {
  const t = useCopy();
  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('traditions.title')} />
      <AppText variant="body" tone="secondary">
        {t('traditions.body')}
      </AppText>
      <View style={styles.picker}>
        <TraditionPicker />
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
