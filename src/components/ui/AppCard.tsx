import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadows, spacing } from '@/theme';

type AppCardProps = {
  children: ReactNode;
  tone?: 'surface' | 'elevated';
  style?: StyleProp<ViewStyle>;
};

export function AppCard({ children, tone = 'surface', style }: AppCardProps) {
  return <View style={[styles.card, tone === 'elevated' && styles.elevated, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadows.sm,
  },
  elevated: {
    backgroundColor: colors.elevated,
    ...shadows.md,
  },
});
