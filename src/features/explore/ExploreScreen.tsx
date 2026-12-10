import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppIcon } from '@/components/icons/AppIcon';
import { ServiceIcon } from '@/components/icons/ServiceIcon';
import { AppCard } from '@/components/ui/AppCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { PressableScale, Reveal } from '@/components/ui/Motion';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import type { TranslationKey } from '@/i18n';
import { useCopy } from '@/hooks/useCopy';
import { colors, radius, spacing } from '@/theme';

const LINKS: {
  href: '/muhurta' | '/priests' | '/puja' | '/astrology' | '/calendar';
  title: TranslationKey;
  icon: 'muhurta' | 'pantulu' | 'puja' | 'astrology' | 'calendar';
  wash: string;
}[] = [
  { href: '/muhurta', title: 'explore.muhurta', icon: 'muhurta', wash: colors.goldWash },
  { href: '/priests', title: 'explore.priests', icon: 'pantulu', wash: colors.maroonWash },
  { href: '/puja', title: 'explore.puja', icon: 'puja', wash: colors.saffronWash },
  { href: '/astrology', title: 'explore.astrology', icon: 'astrology', wash: colors.leafWash },
  { href: '/calendar', title: 'explore.calendar', icon: 'calendar', wash: colors.roseWash },
];

export function ExploreScreen() {
  const t = useCopy();
  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('explore.title')} showBack={false} />
      <AppText variant="body" tone="secondary">
        {t('explore.body')}
      </AppText>
      <View style={styles.list}>
        {LINKS.map((link, index) => (
          <Reveal key={link.href} index={index}>
            <PressableScale
              accessibilityLabel={t(link.title)}
              onPress={() => router.push(link.href)}
              style={styles.item}>
              <AppCard tone="elevated" style={styles.card}>
                <View style={[styles.well, { backgroundColor: link.wash }]}>
                  {link.icon === 'calendar' ? <View style={styles.calendarMark} /> : <ServiceIcon name={link.icon} />}
                </View>
                <View style={styles.copy}>
                  <AppText variant="label">{t(link.title)}</AppText>
                  <AppText variant="caption" tone="muted">
                    {t('common.pending')}
                  </AppText>
                </View>
                <AppIcon name="chevronRight" tone="secondary" />
              </AppCard>
            </PressableScale>
          </Reveal>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  item: {
    width: '100%',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  well: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  calendarMark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
});
