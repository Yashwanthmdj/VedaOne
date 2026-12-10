import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppIcon } from '@/components/icons/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useCopy } from '@/hooks/useCopy';
import { colors, radius, spacing } from '@/theme';
import { goBackOrHome } from '@/utils/navigation';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showBack?: boolean;
};

export function AppHeader({ title, subtitle, onBack = goBackOrHome, showBack = true }: AppHeaderProps) {
  const t = useCopy();

  return (
    <View style={styles.row}>
      {showBack ? (
        <AppButton
          variant="ghost"
          hideLabel
          label={t('common.back')}
          onPress={onBack}
          icon={<AppIcon name="chevronLeft" tone="brand" />}
        />
      ) : (
        <View style={styles.spacer} />
      )}
      <View style={styles.titles}>
        <AppText variant="heading" center accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="secondary" center>
            {subtitle}
          </AppText>
        ) : null}
        <View style={styles.rule} />
      </View>
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  titles: {
    flex: 1,
    gap: spacing.xs,
    alignItems: 'center',
  },
  rule: {
    width: 36,
    height: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.accentGold,
    marginTop: spacing.xs,
  },
  spacer: {
    width: 44,
  },
});
