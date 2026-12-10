import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useMotionEnabled } from '@/hooks/useMotionEnabled';
import { colors, radius } from '@/theme';

type LoadingSkeletonProps = {
  label?: string;
};

export function LoadingSkeleton({ label = 'Loading' }: LoadingSkeletonProps) {
  const motionEnabled = useMotionEnabled();
  const opacity = useSharedValue(0.55);

  useEffect(() => {
    if (!motionEnabled) {
      cancelAnimation(opacity);
      opacity.value = 0.7;
      return;
    }
    opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
    return () => {
      cancelAnimation(opacity);
    };
  }, [motionEnabled, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} style={styles.stack}>
      <Animated.View style={[styles.line, styles.long, animatedStyle]} />
      <Animated.View style={[styles.line, styles.medium, animatedStyle]} />
      <Animated.View style={[styles.line, styles.short, animatedStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 10,
  },
  line: {
    height: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  long: { width: '100%' },
  medium: { width: '78%' },
  short: { width: '46%' },
});
