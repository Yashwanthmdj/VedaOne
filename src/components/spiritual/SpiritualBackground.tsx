import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { DecorativeDoodle, type DoodleVariant } from '@/components/spiritual/DecorativeDoodle';
import { HangingBell } from '@/components/spiritual/HangingBell';
import { HangingDeepam } from '@/components/spiritual/HangingDeepam';
import { useMotionEnabled } from '@/hooks/useMotionEnabled';

type Density = 'full' | 'quiet';

type SpiritualBackgroundProps = {
  density?: Density;
  topInset?: number;
  scrollY?: SharedValue<number>;
};

type DoodlePlacement = {
  variant: DoodleVariant;
  size: number;
  top?: number | `${number}%`;
  bottom?: number | `${number}%`;
  left?: number;
  right?: number;
};

export function SpiritualBackground({ density = 'full', topInset = 0, scrollY }: SpiritualBackgroundProps) {
  const { width, height } = useWindowDimensions();
  const compact = width < 390 || height < 700;
  const motionEnabled = useMotionEnabled();
  const doodles = placements(density, compact);

  const parallaxStyle = useAnimatedStyle(() => {
    if (!motionEnabled || !scrollY) {
      return {};
    }
    return { transform: [{ translateY: scrollY.value * 0.04 }] };
  });

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, parallaxStyle]}>
        {doodles.map((doodle) => (
          <DecorativeDoodle
            key={doodle.variant}
            variant={doodle.variant}
            size={doodle.size}
            style={{ top: doodle.top, bottom: doodle.bottom, left: doodle.left, right: doodle.right }}
          />
        ))}
      </Animated.View>
      {density === 'full' ? (
        <>
          <HangingBell
            size={compact ? 28 : 34}
            delay={0}
            duration={2400}
            style={[styles.ornament, { top: topInset, left: 8 }]}
          />
          {compact ? null : (
            <HangingBell
              size={32}
              delay={480}
              duration={3100}
              style={[styles.ornament, { top: topInset, right: 10 }]}
            />
          )}
          <HangingDeepam
            size={compact ? 30 : 34}
            delay={160}
            style={[styles.ornament, { top: topInset + (compact ? 6 : 4), right: compact ? 8 : 56 }]}
          />
          {compact ? null : (
            <HangingDeepam size={32} delay={360} style={[styles.ornament, { top: topInset + 8, left: 58 }]} />
          )}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ornament: {
    position: 'absolute',
  },
});

function placements(density: Density, compact: boolean): DoodlePlacement[] {
  if (density === 'quiet' || compact) {
    return [
      { variant: 'lotus', size: 130, top: '22%', right: -28 },
      { variant: 'kolam', size: 120, bottom: '8%', left: -36 },
    ];
  }
  return [
    { variant: 'mandala', size: 180, top: '28%', left: -48 },
    { variant: 'lotus', size: 150, top: '14%', right: -30 },
    { variant: 'mango', size: 140, bottom: 96, right: -16 },
    { variant: 'rangoli', size: 130, bottom: '16%', left: -24 },
    { variant: 'kalash', size: 110, top: '52%', right: -18 },
    { variant: 'kolam', size: 120, top: '64%', left: -32 },
  ];
}
