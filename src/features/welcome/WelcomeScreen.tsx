import { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse } from 'react-native-svg';

import { HangingBell } from '@/components/spiritual/HangingBell';
import { HangingDeepam } from '@/components/spiritual/HangingDeepam';
import { SpiritualBackground } from '@/components/spiritual/SpiritualBackground';
import { AppText } from '@/components/ui/AppText';
import { useCopy } from '@/hooks/useCopy';
import { useMotionPreference } from '@/hooks/useMotionEnabled';
import { markLaunchPlayed } from '@/state/launchSession';
import { useGuestStore } from '@/state/guestStore';
import { colors, layout, motion, spacing } from '@/theme';
import { nextRoute } from '@/validation/guest';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

export function WelcomeScreen() {
  const t = useCopy();
  const insets = useSafeAreaInsets();
  const { ready, enabled } = useMotionPreference();
  const completeWelcome = useGuestStore((state) => state.completeWelcome);
  const progress = useSharedValue(0);
  const reduced = useSharedValue(0);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) {
      return;
    }
    finished.current = true;
    markLaunchPlayed();
    completeWelcome();
    const state = useGuestStore.getState();
    router.replace(
      nextRoute({
        welcomeSeen: true,
        onboardingComplete: state.onboardingComplete,
        cityId: state.cityId,
      }),
    );
  }, [completeWelcome]);

  useEffect(() => {
    if (!ready) {
      return;
    }
    markLaunchPlayed();
    if (!enabled) {
      reduced.value = 1;
      progress.value = 1;
      const timer = setTimeout(finish, 700);
      return () => clearTimeout(timer);
    }
    reduced.value = 0;
    progress.value = 0;
    progress.value = withTiming(1, { duration: motion.launch, easing: Easing.out(Easing.cubic) });
    const timer = setTimeout(finish, motion.launch);
    return () => clearTimeout(timer);
  }, [enabled, finish, progress, ready, reduced]);

  const doodleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.18], [0, 1], Extrapolation.CLAMP),
  }));

  const hangStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.06, 0.2], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.value, [0.05, 0.3], [-88, 0], Extrapolation.CLAMP) }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.12, 0.4], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(progress.value, [0.12, 0.45], [0.86, 1], Extrapolation.CLAMP) }],
  }));

  const mandalaProps = useAnimatedProps(() => ({
    strokeDashoffset: interpolate(progress.value, [0.14, 0.5], [640, 0], Extrapolation.CLAMP),
  }));

  const wordStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.42, 0.6], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(progress.value, [0.42, 0.62], [0.94, 1], Extrapolation.CLAMP) }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.54, 0.7], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.value, [0.54, 0.7], [8, 0], Extrapolation.CLAMP) }],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: reduced.value ? 0 : interpolate(progress.value, [0.6, 0.66, 0.8, 0.86], [0, 0.7, 0.7, 0], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(progress.value, [0.6, 0.84], [-160, 180], Extrapolation.CLAMP) },
      { rotate: '18deg' },
    ],
  }));

  const sceneStyle = useAnimatedStyle(() => ({
    opacity: reduced.value ? 1 : interpolate(progress.value, [0.9, 1], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <View style={styles.root}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, doodleStyle]}>
        <SpiritualBackground density="quiet" topInset={insets.top} />
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.ornaments, { top: insets.top }, hangStyle]}>
        <HangingBell size={32} delay={0} duration={2400} style={styles.bellLeft} />
        <HangingDeepam size={32} delay={180} style={styles.lampLeft} />
        <HangingBell size={30} delay={420} duration={3000} style={styles.bellRight} />
        <HangingDeepam size={30} delay={280} style={styles.lampRight} />
      </Animated.View>

      <Animated.View style={[styles.scene, sceneStyle]}>
        <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]} />
        <Svg width={168} height={168} viewBox="0 0 168 168" accessibilityElementsHidden>
          <AnimatedEllipse
            cx="84"
            cy="84"
            rx="22"
            ry="58"
            stroke={colors.accentGold}
            strokeWidth={1.2}
            fill="none"
            strokeDasharray="640"
            animatedProps={mandalaProps}
          />
          <AnimatedEllipse
            cx="84"
            cy="84"
            rx="22"
            ry="58"
            stroke={colors.accentGold}
            strokeWidth={1.2}
            fill="none"
            rotation={60}
            origin="84,84"
            strokeDasharray="640"
            animatedProps={mandalaProps}
          />
          <AnimatedEllipse
            cx="84"
            cy="84"
            rx="22"
            ry="58"
            stroke={colors.accentGold}
            strokeWidth={1.2}
            fill="none"
            rotation={120}
            origin="84,84"
            strokeDasharray="640"
            animatedProps={mandalaProps}
          />
          <Circle cx="84" cy="84" r="5" fill={colors.primary} />
          <Circle cx="84" cy="84" r="34" stroke={colors.rose} strokeWidth={0.8} fill="none" />
        </Svg>
        <Animated.View style={[styles.wordBlock, wordStyle]}>
          <View style={styles.wordClip}>
            <AppText variant="display" brand center accessibilityRole="header" style={styles.wordmark}>
              {t('brand.name')}
            </AppText>
            <Animated.View pointerEvents="none" style={[styles.shimmer, shimmerStyle]} />
          </View>
          <Animated.View style={taglineStyle}>
            <View style={styles.rule} />
            <AppText variant="body" tone="secondary" center>
              {t('brand.tagline')}
            </AppText>
          </Animated.View>
        </Animated.View>
      </Animated.View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('welcome.continue')}
        onPress={finish}
        hitSlop={8}
        style={[styles.continue, { bottom: Math.max(insets.bottom, spacing.lg) }]}>
        <AppText variant="label" tone="brand">
          {t('welcome.continue')}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ornaments: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 110,
  },
  bellLeft: {
    position: 'absolute',
    top: 0,
    left: 12,
  },
  lampLeft: {
    position: 'absolute',
    top: 10,
    left: 58,
  },
  bellRight: {
    position: 'absolute',
    top: 0,
    right: 12,
  },
  lampRight: {
    position: 'absolute',
    top: 12,
    right: 58,
  },
  scene: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  glow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: colors.glow,
  },
  wordBlock: {
    marginTop: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  wordClip: {
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
  },
  wordmark: {
    letterSpacing: 0.4,
  },
  shimmer: {
    position: 'absolute',
    top: -20,
    width: 36,
    height: 90,
    backgroundColor: 'rgba(255, 248, 238, 0.72)',
  },
  rule: {
    alignSelf: 'center',
    width: 42,
    height: 1,
    backgroundColor: colors.accentGold,
    marginBottom: spacing.sm,
  },
  continue: {
    position: 'absolute',
    left: 0,
    right: 0,
    minHeight: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
