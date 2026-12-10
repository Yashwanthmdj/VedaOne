import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { spacing } from '@/theme';

export function MuhurtaScreen() {
  const t = useCopy();
  const stored = useGuestStore((state) => state.muhurtaNote);
  const setMuhurtaNote = useGuestStore((state) => state.setMuhurtaNote);
  const [draft, setDraft] = useState(stored);
  const [saved, setSaved] = useState(false);

  return (
    <ScreenContainer decoration="quiet" keyboardAvoiding>
      <AppHeader title={t('muhurta.title')} />
      <AppCard>
        <AppText variant="label" tone="brand">
          {t('common.pending')}
        </AppText>
        <AppText tone="secondary">{t('muhurta.body')}</AppText>
      </AppCard>
      <View style={styles.form}>
        <AppInput
          label={t('muhurta.placeholder')}
          value={draft}
          onChangeText={(value) => {
            setSaved(false);
            setDraft(value.slice(0, 280));
          }}
          placeholder={t('muhurta.placeholder')}
          multiline
          maxLength={280}
        />
        <AppButton
          label={t('muhurta.save')}
          onPress={() => {
            setMuhurtaNote(draft);
            setSaved(true);
          }}
        />
        {saved ? (
          <AppText variant="caption" tone="secondary">
            {t('muhurta.saved')}
          </AppText>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  form: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
});
