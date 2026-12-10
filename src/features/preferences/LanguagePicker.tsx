import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { colors, layout, radius, spacing } from '@/theme';

export function LanguagePicker() {
  const t = useCopy();
  const language = useGuestStore((state) => state.language);
  const setLanguage = useGuestStore((state) => state.setLanguage);

  return (
    <View style={styles.row}>
      {(['en', 'te'] as const).map((code) => {
        const selected = language === code;
        const label = code === 'en' ? t('language.en') : t('language.te');
        return (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
            onPress={() => setLanguage(code)}
            style={[styles.option, selected && styles.selected]}>
            <AppText variant="label" tone={selected ? 'inverse' : 'primary'} brand={code === 'en'}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    minHeight: layout.minTouch,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  selected: {
    backgroundColor: colors.primary,
  },
});
