import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { spacing } from '@/theme';

type ErrorStateProps = {
  title: string;
  body: string;
  actionLabel: string;
  onAction: () => void;
};

export function ErrorState({ title, body, actionLabel, onAction }: ErrorStateProps) {
  return (
    <View style={styles.wrap} accessibilityRole="alert">
      <AppText variant="heading" center tone="error">
        {title}
      </AppText>
      <AppText variant="body" tone="secondary" center>
        {body}
      </AppText>
      <AppButton label={actionLabel} onPress={onAction} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
});
