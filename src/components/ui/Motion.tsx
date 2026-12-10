import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useMotionEnabled } from '@/hooks/useMotionEnabled';
import { motion } from '@/theme';
import { lightImpact, selectionHaptic } from '@/utils/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PressableScaleProps = {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  haptic?: 'selection' | 'light';
};

export function PressableScale({
  children,
  onPress,
  accessibilityLabel,
  style,
  haptic = 'selection',
}: PressableScaleProps) {
  const motionEnabled = useMotionEnabled();
  const pressed = useSharedValue(1);
  const shrink = () => {
    if (motionEnabled) {
      pressed.value = withTiming(0.97, { duration: motion.fast });
    }
  };
  const release = () => {
    pressed.value = withTiming(1, { duration: motion.fast });
  };
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPressIn={shrink}
      onPressOut={release}
      onPress={() => {
        if (haptic === 'light') {
          void lightImpact();
        } else {
          void selectionHaptic();
        }
        onPress();
      }}
      style={[style, animatedStyle]}>
      {children}
    </AnimatedPressable>
  );
}

type RevealProps = {
  index?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Staggered fade and slide for the first paint. Still when motion is reduced. */
export function Reveal({ index = 0, children, style }: RevealProps) {
  const motionEnabled = useMotionEnabled();
  if (!motionEnabled) {
    return <View style={style}>{children}</View>;
  }
  return (
    <Animated.View
      style={style}
      entering={FadeInDown.duration(520).delay(Math.min(index, 8) * 70)}>
      {children}
    </Animated.View>
  );
}

/** A very small, slow scale. Used for the notification bell. */
export function GentlePulse({ children }: { children: ReactNode }) {
  const motionEnabled = useMotionEnabled();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!motionEnabled) {
      cancelAnimation(pulse);
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
    return () => {
      cancelAnimation(pulse);
    };
  }, [motionEnabled, pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return <Animated.View style={[styles.pulse, animatedStyle]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  pulse: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
