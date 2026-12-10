import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

import { SpiritualBackground } from '@/components/spiritual/SpiritualBackground';
import { useMotionEnabled } from '@/hooks/useMotionEnabled';
import { colors, layout, spacing } from '@/theme';

type ScreenContainerProps = {
  children: ReactNode;
  scroll?: boolean;
  decoration?: 'full' | 'quiet' | 'none';
  keyboardAvoiding?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
};

export function ScreenContainer({
  children,
  scroll = true,
  decoration = 'quiet',
  keyboardAvoiding = false,
  edges = ['top', 'left', 'right'],
  contentStyle,
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();
  const motionEnabled = useMotionEnabled();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const content = scroll ? (
    <Animated.ScrollView
      onScroll={motionEnabled ? onScroll : undefined}
      scrollEventThrottle={16}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.xl },
        contentStyle,
      ]}>
      <View style={styles.column}>{children}</View>
    </Animated.ScrollView>
  ) : (
    <View style={[styles.content, styles.column, styles.fill, contentStyle]}>{children}</View>
  );

  return (
    <View style={styles.root}>
      {decoration === 'none' ? null : (
        <SpiritualBackground
          density={decoration}
          topInset={insets.top}
          scrollY={scroll && motionEnabled ? scrollY : undefined}
        />
      )}
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        enabled={keyboardAvoiding}>
        <SafeAreaView style={styles.fill} edges={edges}>
          {content}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fill: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  column: {
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
  },
});
