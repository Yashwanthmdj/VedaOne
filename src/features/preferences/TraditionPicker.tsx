import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { TRADITIONS } from '@/data/traditions';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { colors, layout, radius, spacing } from '@/theme';

export function TraditionPicker() {
  const t = useCopy();
  const selected = useGuestStore((state) => state.traditionIds);
  const toggleTradition = useGuestStore((state) => state.toggleTradition);

  return (
    <View style={styles.wrap}>
      {TRADITIONS.map((tradition) => {
        const active = selected.includes(tradition.id);
        return (
          <Pressable
            key={tradition.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => toggleTradition(tradition.id)}
            style={[styles.chip, active && styles.chipActive]}>
            <AppText variant="label" tone={active ? 'inverse' : 'primary'}>
              {t(tradition.labelKey)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: layout.minTouch,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
