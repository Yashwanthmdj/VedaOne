import { Text, StyleSheet, type TextProps, type TextStyle } from 'react-native';

import { useFontReady } from '@/hooks/fontReady';
import { useGuestStore } from '@/state/guestStore';
import { colors, fontFamily, typography } from '@/theme';

type Variant = keyof typeof typography;
type Tone = 'primary' | 'secondary' | 'muted' | 'accent' | 'inverse' | 'brand' | 'success' | 'error';

type AppTextProps = TextProps & {
  variant?: Variant;
  tone?: Tone;
  /** Keep the Latin editorial face for the VedaOne wordmark. */
  brand?: boolean;
  center?: boolean;
};

const toneColor: Record<Tone, string> = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accentGold,
  inverse: colors.inverse,
  brand: colors.primary,
  success: colors.success,
  error: colors.error,
};

const teluguFamily: Record<Variant, string> = {
  display: fontFamily.teluguSemibold,
  title: fontFamily.teluguSemibold,
  heading: fontFamily.teluguSemibold,
  body: fontFamily.telugu,
  label: fontFamily.teluguSemibold,
  caption: fontFamily.telugu,
};

const fallbackWeight: Record<Variant, TextStyle['fontWeight']> = {
  display: '600',
  title: '600',
  heading: '500',
  body: '400',
  label: '600',
  caption: '400',
};

export function AppText({
  variant = 'body',
  tone = 'primary',
  brand = false,
  center = false,
  style,
  ...rest
}: AppTextProps) {
  const fontsReady = useFontReady();
  const language = useGuestStore((state) => state.language);
  const useTelugu = language === 'te' && !brand;
  const base = typography[variant];
  const family = !fontsReady ? undefined : useTelugu ? teluguFamily[variant] : base.fontFamily;

  return (
    <Text
      allowFontScaling
      {...rest}
      style={[
        styles.base,
        {
          color: toneColor[tone],
          fontSize: base.fontSize,
          lineHeight: useTelugu ? Math.round(base.lineHeight * 1.2) : base.lineHeight,
          fontFamily: family,
          fontWeight: fontsReady ? undefined : fallbackWeight[variant],
          textAlign: center ? 'center' : undefined,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.textPrimary,
  },
});
