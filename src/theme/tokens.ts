import { Platform, type TextStyle, type ViewStyle } from 'react-native';

/**
 * Sacred Ivory tokens.
 * These values are the only color, type, radius, spacing, shadow, and motion
 * values feature code should use. See docs/DESIGN_SYSTEM.md.
 *
 * Semantic names stay stable so screens pick up the palette without a rewrite.
 * appBackground, section, card, elevated, maroon, gold, saffron, leaf, and rose
 * are the product names for the same colors.
 */
const shadowWarm = '#6A4D34';

export const colors = {
  background: '#FBF7F0',
  surface: '#FFFDF9',
  surfaceSecondary: '#F6EFE3',
  elevated: '#FFF8EE',
  accentGold: '#C4973F',
  primary: '#8A4B3D',
  sandal: '#5D4037',
  success: '#6F7E5A',
  festiveAmber: '#D88B4A',
  rose: '#D7A299',
  textPrimary: '#2E241D',
  textSecondary: '#6B6258',
  textMuted: '#8D847B',
  border: '#E7DCCB',
  error: '#B42318',
  inverse: '#FFFFFF',
  goldWash: 'rgba(196, 151, 63, 0.16)',
  maroonWash: 'rgba(138, 75, 61, 0.12)',
  saffronWash: 'rgba(216, 139, 74, 0.18)',
  leafWash: 'rgba(111, 126, 90, 0.16)',
  roseWash: 'rgba(215, 162, 153, 0.32)',
  glow: 'rgba(196, 151, 63, 0.22)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const fontFamily = {
  display: 'CormorantGaramond_600SemiBold',
  displayMedium: 'CormorantGaramond_500Medium',
  sans: 'Manrope_400Regular',
  sansMedium: 'Manrope_500Medium',
  sansSemibold: 'Manrope_600SemiBold',
  telugu: 'NotoSansTelugu_400Regular',
  teluguMedium: 'NotoSansTelugu_500Medium',
  teluguSemibold: 'NotoSansTelugu_600SemiBold',
} as const;

export const typography = {
  display: {
    fontFamily: fontFamily.display,
    fontSize: 40,
    lineHeight: 46,
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 34,
    lineHeight: 40,
  },
  heading: {
    fontFamily: fontFamily.displayMedium,
    fontSize: 26,
    lineHeight: 32,
  },
  body: {
    fontFamily: fontFamily.sans,
    fontSize: 16,
    lineHeight: 24,
  },
  label: {
    fontFamily: fontFamily.sansSemibold,
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamily.sans,
    fontSize: 13,
    lineHeight: 18,
  },
} as const satisfies Record<string, TextStyle>;

export const shadows = {
  sm: Platform.select<ViewStyle>({
    ios: {
      shadowColor: shadowWarm,
      shadowOpacity: 0.12,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 2 },
    default: {
      shadowColor: shadowWarm,
      shadowOpacity: 0.12,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
  }),
  md: Platform.select<ViewStyle>({
    ios: {
      shadowColor: shadowWarm,
      shadowOpacity: 0.16,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 8 },
    },
    android: { elevation: 4 },
    default: {
      shadowColor: shadowWarm,
      shadowOpacity: 0.16,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 8 },
    },
  }),
} as const;

export const elevation = {
  none: 0,
  raised: 2,
  floating: 6,
} as const;

export const motion = {
  fast: 180,
  normal: 320,
  slow: 700,
  bell: 2600,
  flame: 900,
  mandala: 1600,
  /** Calm launch intro. Kept inside the 3–4 second brief. */
  launch: 3800,
} as const;

export const layout = {
  contentMaxWidth: 720,
  minTouch: 44,
  doodleOpacity: 0.06,
} as const;
