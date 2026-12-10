import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { useMotionEnabled } from '@/hooks/useMotionEnabled';
import { colors, motion, radius, shadows } from '@/theme';

type VerificationEmblemProps = {
  tone: 'idle' | 'error' | 'success';
};

export function VerificationEmblem({ tone }: VerificationEmblemProps) {
  const motionEnabled = useMotionEnabled();
  const scale = useSharedValue(1);
  const offset = useSharedValue(0);

  useEffect(() => {
    if (!motionEnabled || tone !== 'idle') {
      cancelAnimation(scale);
      scale.value = 1;
      return;
    }
    scale.value = withRepeat(
      withSequence(withTiming(1.05, { duration: motion.slow }), withTiming(1, { duration: motion.slow })),
      -1,
      false,
    );
    return () => cancelAnimation(scale);
  }, [motionEnabled, scale, tone]);

  useEffect(() => {
    if (!motionEnabled || tone !== 'error') {
      offset.value = 0;
      return;
    }
    offset.value = withSequence(withTiming(-7, { duration: 45 }), withTiming(7, { duration: 45 }), withTiming(0, { duration: 45 }));
  }, [motionEnabled, offset, tone]);

  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }, { scale: scale.value }],
  }));

  const ring = tone === 'error' ? colors.error : tone === 'success' ? colors.success : colors.accentGold;

  return (
    <View style={styles.wrap} accessibilityElementsHidden>
      <Animated.View style={[styles.disc, animated]}>
        <Svg width={72} height={72} viewBox="0 0 72 72">
          <Circle cx={36} cy={36} r={30} stroke={ring} strokeWidth={1.5} fill={colors.elevated} />
          <Path d="M36 22c2 6 8 8 8 14a8 8 0 1 1-16 0c0-6 6-8 8-14z" fill={tone === 'error' ? colors.rose : colors.festiveAmber} />
          <Path d="M36 30c1 3 3 4 3 7a3 3 0 1 1-6 0c0-3 2-4 3-7z" fill={colors.accentGold} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginBottom: 8,
  },
  disc: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
});
