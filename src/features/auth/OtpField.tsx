import { StyleSheet, TextInput, View } from 'react-native';

import { colors, fontFamily, radius, spacing } from '@/theme';
import { useFontReady } from '@/hooks/fontReady';

type OtpFieldProps = {
  value: string;
  length: number;
  onChange: (value: string) => void;
  accessibilityLabel: string;
};

export function OtpField({ value, length, onChange, accessibilityLabel }: OtpFieldProps) {
  const fontsReady = useFontReady();
  const digits = value.replace(/\D/g, '').slice(0, length);

  return (
    <View>
      <TextInput
        value={digits}
        onChangeText={(next) => onChange(next.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        importantForAutofill="yes"
        maxLength={length}
        accessibilityLabel={accessibilityLabel}
        style={styles.capture}
      />
      <View pointerEvents="none" style={styles.row} accessibilityElementsHidden>
        {Array.from({ length }, (_, index) => (
          <View key={index} style={[styles.cell, digits[index] ? styles.cellFilled : null]}>
            <TextInput
              editable={false}
              value={digits[index] ?? ''}
              style={[styles.digit, fontsReady ? { fontFamily: fontFamily.sansSemibold } : null]}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  capture: {
    position: 'absolute',
    zIndex: 1,
    left: 0,
    right: 0,
    height: 56,
    color: 'transparent',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  cell: {
    flex: 1,
    minHeight: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFilled: {
    borderColor: colors.accentGold,
  },
  digit: {
    fontSize: 22,
    color: colors.textPrimary,
    textAlign: 'center',
    minWidth: 24,
  },
});
