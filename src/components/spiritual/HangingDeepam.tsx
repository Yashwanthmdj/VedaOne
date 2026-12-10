import { useEffect } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { useMotionEnabled } from '@/hooks/useMotionEnabled';
import { colors, motion } from '@/theme';

type HangingDeepamProps = {
  size?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

export function HangingDeepam({ size = 36, delay = 0, style }: HangingDeepamProps) {
  const motionEnabled = useMotionEnabled();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.85);

  useEffect(() => {
    if (!motionEnabled) {
      cancelAnimation(scale);
      cancelAnimation(opacity);
      scale.value = 1;
      opacity.value = 0.9;
      return;
    }
    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1.08, { duration: motion.flame * 0.45, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.92, { duration: motion.flame * 0.35, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: motion.flame * 0.3, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
    opacity.value = withDelay(
      delay + 120,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 380 }),
          withTiming(0.62, { duration: 460 }),
        ),
        -1,
        true,
      ),
    );
    return () => {
      cancelAnimation(scale);
      cancelAnimation(opacity);
    };
  }, [delay, motionEnabled, opacity, scale]);

  const flameStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width: size, height: size * 2.5 }, style]}>
      <Svg width={size} height={size * 2.5} viewBox="0 0 40 100">
        <Circle cx="20" cy="6" r="1.6" fill={colors.accentGold} />
        <Circle cx="20" cy="13" r="1.6" fill={colors.accentGold} />
        <Circle cx="20" cy="20" r="1.6" fill={colors.accentGold} />
        <Path d="M20 22v8" stroke={colors.accentGold} strokeWidth={1.1} />
        <Ellipse cx="20" cy="48" rx="13" ry="6" fill={colors.accentGold} />
        <Path d="M8 48c1 12 6 18 12 18s11-6 12-18" fill={colors.primary} opacity={0.9} />
        <Ellipse cx="20" cy="46" rx="8" ry="2.4" fill={colors.festiveAmber} opacity={0.35} />
      </Svg>
      <Animated.View pointerEvents="none" style={[styles.flame, flameStyle]}>
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Circle cx="20" cy="24" r="10" fill={colors.festiveAmber} opacity={0.28} />
          <Path d="M20 6c3 6 6 9 6 14a6 6 0 0 1-12 0c0-5 3-8 6-14Z" fill={colors.festiveAmber} />
          <Path d="M20 16c1.2 2.4 2.2 3.6 2.2 5.2a2.2 2.2 0 0 1-4.4 0C17.8 19.6 18.8 18.4 20 16Z" fill="#FFF6E4" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flame: {
    position: 'absolute',
    top: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});
