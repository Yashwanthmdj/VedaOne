import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useFontReady } from '@/hooks/fontReady';
import { colors, fontFamily, radius, spacing } from '@/theme';
import { selectionHaptic } from '@/utils/haptics';
import { editOtp } from '@/validation/auth';

type OtpFieldProps = {
  value: string;
  length: number;
  onChange: (value: string) => void;
  onOverflow: () => void;
  accessibilityLabel: string;
};

export function OtpField({ value, length, onChange, onOverflow, accessibilityLabel }: OtpFieldProps) {
  const fontsReady = useFontReady();
  const [focused, setFocused] = useState(false);
  const activeIndex = value.length >= length ? length - 1 : value.length;

  function change(raw: string) {
    const edit = editOtp(raw, length);
    if (edit.status === 'overflow') {
      onChange('');
      onOverflow();
      return;
    }
    if (edit.value !== value) {
      void selectionHaptic();
    }
    onChange(edit.value);
  }

  return (
    <View style={styles.frame}>
      <View pointerEvents="none" style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length }, (_, index) => {
          const filled = Boolean(value[index]);
          const active = focused && index === activeIndex;
          return (
            <View
              key={index}
              style={[styles.cell, filled ? styles.cellFilled : null, active ? styles.cellActive : null]}
            >
              <Text style={[styles.digit, fontsReady ? { fontFamily: fontFamily.sansSemibold } : null]}>{value[index] ?? ''}</Text>
            </View>
          );
        })}
      </View>
      <TextInput
        value={value}
        onChangeText={change}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        importantForAutofill="yes"
        autoFocus
        caretHidden
        maxLength={length}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityLabel}
        style={styles.capture}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    minHeight: 64,
    justifyContent: 'center',
  },
  capture: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
    color: 'transparent',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cell: {
    flex: 1,
    minHeight: 64,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFilled: {
    borderColor: colors.accentGold,
    backgroundColor: colors.surface,
  },
  cellActive: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  digit: {
    fontSize: 26,
    lineHeight: 32,
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
