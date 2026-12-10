import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { colors, radius, shadows, spacing } from '@/theme';

type EmptyStateProps = {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, body, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.wrap} accessibilityRole="summary">
      <View style={styles.mark}>
        <Svg width={56} height={56} viewBox="0 0 56 56" accessibilityElementsHidden>
        <Ellipse cx="28" cy="34" rx="8" ry="16" stroke={colors.accentGold} strokeWidth={1.4} fill="none" />
        <Ellipse
          cx="28"
          cy="34"
          rx="8"
          ry="16"
          stroke={colors.accentGold}
          strokeWidth={1.4}
          fill="none"
          rotation={60}
          origin="28,34"
        />
        <Ellipse
          cx="28"
          cy="34"
          rx="8"
          ry="16"
          stroke={colors.accentGold}
          strokeWidth={1.4}
          fill="none"
          rotation={120}
          origin="28,34"
        />
        <Circle cx="28" cy="34" r="4" fill={colors.primary} />
        </Svg>
      </View>
      <AppText variant="heading" center>
        {title}
      </AppText>
      <AppText variant="body" tone="secondary" center>
        {body}
      </AppText>
      {actionLabel && onAction ? <AppButton label={actionLabel} onPress={onAction} variant="secondary" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.elevated,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadows.sm,
  },
  mark: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.roseWash,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
