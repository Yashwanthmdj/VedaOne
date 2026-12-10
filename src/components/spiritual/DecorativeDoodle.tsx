import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path } from 'react-native-svg';

import { colors, layout } from '@/theme';

export type DoodleVariant = 'lotus' | 'kolam' | 'mandala' | 'mango' | 'rangoli' | 'kalash';

type DecorativeDoodleProps = {
  variant: DoodleVariant;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function DecorativeDoodle({ variant, size = 150, style }: DecorativeDoodleProps) {
  return (
    <Svg
      pointerEvents="none"
      accessibilityElementsHidden
      width={size}
      height={size}
      viewBox="0 0 120 120"
      style={[styles.doodle, style]}>
      {variant === 'lotus' ? <Lotus /> : null}
      {variant === 'kolam' ? <Kolam /> : null}
      {variant === 'mandala' ? <Mandala /> : null}
      {variant === 'mango' ? <MangoLeaves /> : null}
      {variant === 'rangoli' ? <Rangoli /> : null}
      {variant === 'kalash' ? <Kalash /> : null}
    </Svg>
  );
}

function Lotus() {
  return (
    <G stroke={colors.primary} strokeWidth={1.4} fill="none">
      <Ellipse cx="60" cy="68" rx="12" ry="26" />
      <Ellipse cx="60" cy="68" rx="12" ry="26" rotation={45} origin="60,68" />
      <Ellipse cx="60" cy="68" rx="12" ry="26" rotation={90} origin="60,68" />
      <Ellipse cx="60" cy="68" rx="12" ry="26" rotation={135} origin="60,68" />
      <Circle cx="60" cy="68" r="7" stroke={colors.accentGold} />
    </G>
  );
}

function Kolam() {
  return (
    <G stroke={colors.accentGold} strokeWidth={1.3} fill="none">
      <Path d="M60 18c18 0 28 14 28 28S78 86 60 86 32 74 32 46 42 18 60 18Z" />
      <Path d="M60 30c12 0 18 10 18 18s-6 22-18 22-18-14-18-22 6-18 18-18Z" />
      <Circle cx="60" cy="48" r="2" fill={colors.primary} stroke="none" />
      <Circle cx="46" cy="36" r="1.6" fill={colors.primary} stroke="none" />
      <Circle cx="74" cy="36" r="1.6" fill={colors.primary} stroke="none" />
      <Circle cx="40" cy="54" r="1.6" fill={colors.primary} stroke="none" />
      <Circle cx="80" cy="54" r="1.6" fill={colors.primary} stroke="none" />
    </G>
  );
}

function Mandala() {
  return (
    <G stroke={colors.primary} strokeWidth={1.1} fill="none">
      <Circle cx="60" cy="60" r="18" />
      <Circle cx="60" cy="60" r="32" stroke={colors.accentGold} />
      <Circle cx="60" cy="60" r="46" />
      <Line x1="60" y1="14" x2="60" y2="106" />
      <Line x1="14" y1="60" x2="106" y2="60" />
      <Line x1="27" y1="27" x2="93" y2="93" />
      <Line x1="93" y1="27" x2="27" y2="93" />
    </G>
  );
}

function MangoLeaves() {
  return (
    <G stroke={colors.primary} strokeWidth={1.3} fill="none">
      <Path d="M18 78c22-8 38-28 48-52 6 22 20 38 42 48-24 6-40 18-48 36-6-20-20-32-42-32Z" />
      <Path d="M66 30c2 16 6 28 14 40" stroke={colors.accentGold} />
    </G>
  );
}

function Rangoli() {
  return (
    <G stroke={colors.accentGold} strokeWidth={1.3} fill="none">
      <Path d="M60 16 100 60 60 104 20 60Z" />
      <Path d="M60 32 86 60 60 88 34 60Z" stroke={colors.primary} />
      <Circle cx="60" cy="60" r="8" />
    </G>
  );
}

function Kalash() {
  return (
    <G stroke={colors.primary} strokeWidth={1.4} fill="none">
      <Path d="M42 36c6-10 30-10 36 0" />
      <Path d="M40 40h40l6 34c-12 12-40 12-52 0l6-34Z" />
      <Path d="M36 78c8 8 40 8 48 0" stroke={colors.accentGold} />
      <Path d="M60 28v8" stroke={colors.accentGold} />
    </G>
  );
}

const styles = StyleSheet.create({
  doodle: {
    position: 'absolute',
    opacity: layout.doodleOpacity,
  },
});
