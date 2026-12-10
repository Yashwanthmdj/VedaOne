import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import type { TranslationKey } from '@/i18n';
import { useCopy } from '@/hooks/useCopy';
import { useMotionEnabled } from '@/hooks/useMotionEnabled';
import { useGuestStore } from '@/state/guestStore';
import { colors, spacing } from '@/theme';
import { router } from 'expo-router';

const SLIDES: { title: TranslationKey; body: TranslationKey }[] = [
  { title: 'onboarding.1.title', body: 'onboarding.1.body' },
  { title: 'onboarding.2.title', body: 'onboarding.2.body' },
  { title: 'onboarding.3.title', body: 'onboarding.3.body' },
];

export function OnboardingScreen() {
  const t = useCopy();
  const motionEnabled = useMotionEnabled();
  const completeOnboarding = useGuestStore((state) => state.completeOnboarding);
  const [index, setIndex] = useState(0);
  const { width } = useWindowDimensions();
  const artSize = Math.min(width * 0.62, 280);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  if (!slide) {
    return null;
  }

  const finish = () => {
    completeOnboarding();
    router.replace('/preferences');
  };

  return (
    <ScreenContainer decoration="quiet" scroll={false} contentStyle={styles.content}>
      <View style={styles.top}>
        <AppButton variant="ghost" label={t('onboarding.skip')} onPress={finish} />
      </View>
      <View style={styles.middle}>
        <Animated.View key={index} entering={motionEnabled ? FadeIn.duration(360) : undefined}>
          <OnboardingArt index={index} size={artSize} />
        </Animated.View>
        <AppText variant="title" center accessibilityRole="header">
          {t(slide.title)}
        </AppText>
        <AppText variant="body" tone="secondary" center>
          {t(slide.body)}
        </AppText>
      </View>
      <View style={styles.bottom}>
        <View
          accessibilityLabel={t('onboarding.progress', { current: index + 1, total: SLIDES.length })}
          style={styles.dots}>
          {SLIDES.map((item, dotIndex) => (
            <View key={item.title} style={[styles.dot, dotIndex === index && styles.dotActive]} />
          ))}
        </View>
        <AppButton
          label={last ? t('onboarding.start') : t('onboarding.continue')}
          onPress={() => {
            if (last) {
              finish();
              return;
            }
            setIndex((current) => current + 1);
          }}
        />
      </View>
    </ScreenContainer>
  );
}

function OnboardingArt({ index, size }: { index: number; size: number }) {
  return (
    <Svg width={size} height={size * 0.78} viewBox="0 0 240 180" accessibilityElementsHidden>
      {index === 0 ? <TraditionsArt /> : null}
      {index === 1 ? <PanchangArt /> : null}
      {index === 2 ? <PriestArt /> : null}
    </Svg>
  );
}

function TraditionsArt() {
  return (
    <>
      <Path d="M20 150c40-10 70-40 90-90 12 40 40 70 80 84-46 8-74 30-86 56-8-28-36-46-84-50Z" stroke={colors.primary} strokeWidth={1.6} fill="none" />
      <Ellipse cx="120" cy="108" rx="16" ry="34" stroke={colors.accentGold} strokeWidth={1.5} fill="none" />
      <Ellipse cx="120" cy="108" rx="16" ry="34" stroke={colors.accentGold} strokeWidth={1.5} fill="none" rotation={60} origin="120,108" />
      <Ellipse cx="120" cy="108" rx="16" ry="34" stroke={colors.accentGold} strokeWidth={1.5} fill="none" rotation={120} origin="120,108" />
      <Circle cx="120" cy="108" r="7" fill={colors.primary} />
    </>
  );
}

function PanchangArt() {
  return (
    <>
      <Circle cx="120" cy="90" r="58" stroke={colors.primary} strokeWidth={1.5} fill="none" />
      <Circle cx="120" cy="90" r="40" stroke={colors.accentGold} strokeWidth={1.3} fill="none" />
      <Path d="M120 58v34l22 14" stroke={colors.primary} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <Circle cx="168" cy="48" r="14" stroke={colors.accentGold} strokeWidth={1.4} fill="none" />
      <Path d="M40 46c10 16 10 28 0 40 12-6 22-6 34 0-6-16-6-28 0-40-12 8-22 8-34 0Z" stroke={colors.primary} strokeWidth={1.3} fill="none" />
    </>
  );
}

function PriestArt() {
  return (
    <>
      <Path d="M36 150V70l84-40 84 40v80" stroke={colors.primary} strokeWidth={1.6} fill="none" />
      <Path d="M96 150V96h48v54" stroke={colors.accentGold} strokeWidth={1.5} fill="none" />
      <Path d="M108 78c4-12 20-12 24 0l4 22c-8 6-24 6-32 0l4-22Z" stroke={colors.primary} strokeWidth={1.4} fill="none" />
      <Path d="M120 66v8" stroke={colors.accentGold} strokeWidth={1.4} strokeLinecap="round" />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  top: {
    alignItems: 'flex-end',
  },
  middle: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  bottom: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 22,
    backgroundColor: colors.primary,
  },
});
