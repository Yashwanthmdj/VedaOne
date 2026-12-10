import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme';

type IconName = 'bell' | 'person' | 'chevronLeft' | 'chevronRight' | 'close';
type IconTone = 'primary' | 'brand' | 'inverse' | 'secondary';

const toneColor = {
  primary: colors.textPrimary,
  brand: colors.primary,
  inverse: colors.inverse,
  secondary: colors.textSecondary,
} as const;

type AppIconProps = {
  name: IconName;
  size?: number;
  tone?: IconTone;
};

export function AppIcon({ name, size = 22, tone = 'primary' }: AppIconProps) {
  const stroke = toneColor[tone];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden>
      {name === 'bell' ? (
        <>
          <Path
            d="M6 9.5a6 6 0 1 1 12 0c0 4 1.2 5.2 1.8 5.8H4.2C4.8 14.7 6 13.5 6 9.5Z"
            stroke={stroke}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path d="M10 18.2a2 2 0 0 0 4 0" stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
        </>
      ) : null}
      {name === 'person' ? (
        <>
          <Circle cx="12" cy="8" r="3.2" stroke={stroke} strokeWidth={1.6} />
          <Path
            d="M5.5 19.2c1.2-2.8 3.4-4.2 6.5-4.2s5.3 1.4 6.5 4.2"
            stroke={stroke}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </>
      ) : null}
      {name === 'chevronLeft' ? (
        <Path d="M14.5 5.5 8 12l6.5 6.5" stroke={stroke} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {name === 'chevronRight' ? (
        <Path d="M9.5 5.5 16 12l-6.5 6.5" stroke={stroke} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {name === 'close' ? (
        <Path d="M6 6l12 12M18 6 6 18" stroke={stroke} strokeWidth={1.7} strokeLinecap="round" />
      ) : null}
    </Svg>
  );
}
