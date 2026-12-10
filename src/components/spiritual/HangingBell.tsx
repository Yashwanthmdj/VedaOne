import { useEffect } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { useMotionEnabled } from '@/hooks/useMotionEnabled';
import { colors, motion } from '@/theme';

type HangingBellProps = {
  size?: number;
  delay?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
};

export function HangingBell({ size = 34, delay = 0, duration = motion.bell, style }: HangingBellProps) {
  const motionEnabled = useMotionEnabled();
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (!motionEnabled) {
      cancelAnimation(rotation);
      rotation.value = 0;
      return;
    }
    rotation.value = -5;
    rotation.value = withDelay(
      delay,
      withRepeat(
        withTiming(5, { duration, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
    return () => {
      cancelAnimation(rotation);
    };
  }, [delay, duration, motionEnabled, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.bell, { width: size, height: size * 2.15 }, style, animatedStyle]}>
      <Svg width={size} height={size * 2.15} viewBox="0 0 40 86">
        <Path d="M20 0v16" stroke={colors.accentGold} strokeWidth={1.2} />
        <Circle cx="20" cy="18" r="2" fill={colors.accentGold} />
        <Path
          d="M12 28c2.2-5 13.8-5 16 0l2.4 18c-4.6 6-16.2 6-20.8 0L12 28Z"
          fill={colors.accentGold}
          opacity={0.9}
        />
        <Path d="M14 46h12" stroke={colors.primary} strokeWidth={1.2} opacity={0.55} />
        <Circle cx="20" cy="52" r="2.2" fill={colors.primary} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bell: {
    transformOrigin: 'top center',
  },
});
