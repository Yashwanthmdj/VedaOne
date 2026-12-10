import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, fontFamily, radius, spacing } from '@/theme';
import { useFontReady } from '@/hooks/fontReady';
import { useGuestStore } from '@/state/guestStore';

type AppInputProps = TextInputProps & {
  label: string;
  error?: string;
};

export function AppInput({ label, error, style, ...rest }: AppInputProps) {
  const fontsReady = useFontReady();
  const language = useGuestStore((state) => state.language);
  const family = !fontsReady ? undefined : language === 'te' ? fontFamily.telugu : fontFamily.sans;

  return (
    <View style={styles.wrap}>
      <AppText variant="label" nativeID={`${label}-label`}>
        {label}
      </AppText>
      <TextInput
        {...rest}
        accessibilityLabel={rest.accessibilityLabel ?? label}
        accessibilityHint={error}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          { fontFamily: family },
          error ? styles.inputError : null,
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption" tone="error">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
    fontSize: 16,
  },
  inputError: {
    borderColor: colors.error,
  },
});
