import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/theme';

type ServiceName = 'muhurta' | 'pantulu' | 'puja' | 'astrology';

export function ServiceIcon({ name, size = 28 }: { name: ServiceName; size?: number }) {
  const stroke = colors.primary;
  const gold = colors.accentGold;
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none" accessibilityElementsHidden>
      {name === 'muhurta' ? (
        <>
          <Circle cx="16" cy="16" r="10" stroke={stroke} strokeWidth={1.4} />
          <Path d="M16 9v7l4 3" stroke={gold} strokeWidth={1.5} strokeLinecap="round" />
          <Circle cx="16" cy="16" r="1.3" fill={gold} />
        </>
      ) : null}
      {name === 'pantulu' ? (
        <>
          <Path
            d="M11 12c2-4 8-4 10 0l2 10c-3 3-11 3-14 0l2-10Z"
            stroke={stroke}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
          <Path d="M13 12h6" stroke={gold} strokeWidth={1.4} strokeLinecap="round" />
          <Path d="M16 8v3" stroke={gold} strokeWidth={1.4} strokeLinecap="round" />
        </>
      ) : null}
      {name === 'puja' ? (
        <>
          <Path d="M16 7c1.2 2.4.6 4-1 5.2 2.4.2 4 1.6 4 3.4" stroke={gold} strokeWidth={1.4} strokeLinecap="round" />
          <Ellipse cx="16" cy="22" rx="7" ry="3.2" stroke={stroke} strokeWidth={1.4} />
          <Path d="M10 22c.4 3 2.6 5 6 5s5.6-2 6-5" stroke={stroke} strokeWidth={1.4} />
        </>
      ) : null}
      {name === 'astrology' ? (
        <>
          <Path
            d="M18 8.5a7.5 7.5 0 1 0 5.2 12.8A6 6 0 0 1 18 8.5Z"
            stroke={stroke}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
          <Circle cx="23" cy="9" r="1.2" fill={gold} />
        </>
      ) : null}
    </Svg>
  );
}
