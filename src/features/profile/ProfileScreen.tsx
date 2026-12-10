import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppIcon } from '@/components/icons/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { GentlePulse, PressableScale } from '@/components/ui/Motion';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { getCity, localizedName } from '@/data/locations';
import { TRADITIONS } from '@/data/traditions';
import { useAuth } from '@/features/auth/AuthProvider';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { colors, layout, radius, shadows, spacing } from '@/theme';

export function ProfileScreen() {
  const t = useCopy();
  const { session, env } = useAuth();
  const language = useGuestStore((state) => state.language);
  const city = getCity(useGuestStore((state) => state.cityId));
  const traditionIds = useGuestStore((state) => state.traditionIds);
  const reviewIntroduction = useGuestStore((state) => state.reviewIntroduction);
  const traditionLabel =
    traditionIds.length === 0
      ? t('profile.noneSelected')
      : traditionIds
          .map((id) => {
            const tradition = TRADITIONS.find((item) => item.id === id);
            return tradition ? t(tradition.labelKey) : id;
          })
          .join(', ');

  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('tabs.profile')} showBack={false} />
      <AppCard tone="elevated">
        <View style={styles.identity}>
          <GentlePulse>
            <View
              style={styles.avatar}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants">
              <AppText variant="heading" brand tone="inverse">
                V
              </AppText>
            </View>
          </GentlePulse>
          <View style={styles.identityCopy}>
            <AppText variant="heading">{session ? t('account.title') : t('profile.guestTitle')}</AppText>
            <AppText tone="secondary">{session ? session.user.email : t('profile.guestBody')}</AppText>
          </View>
        </View>
      </AppCard>
      <View style={styles.list}>
        <SettingsRow
          label={t('profile.location')}
          value={city ? `${localizedName(city.name, language)} · ${city.timeZone}` : t('profile.noneSelected')}
          onPress={() => router.push('/location')}
        />
        <SettingsRow
          label={t('profile.language')}
          value={language === 'te' ? t('language.te') : t('language.en')}
          onPress={() => router.push('/language')}
        />
        <SettingsRow label={t('profile.traditions')} value={traditionLabel} onPress={() => router.push('/traditions')} />
        <SettingsRow
          label={t('profile.notifications')}
          value={t('common.savedOnDevice')}
          onPress={() => router.push('/notifications')}
        />
      </View>
      <AppCard tone="elevated">
        <AppText variant="label">{t('profile.accountTitle')}</AppText>
        <AppText tone="secondary">
          {session
            ? t('account.purpose')
            : env.supabaseConfigured
              ? t('profile.accountReady')
              : t(env.configurationError === 'secret-key' ? 'auth.configSecret' : 'auth.configMissing')}
        </AppText>
        {session ? (
          <AppButton label={t('account.title')} onPress={() => router.push('/account')} />
        ) : (
          <AppButton
            label={t('profile.signIn')}
            onPress={() => router.push('/sign-in')}
            disabled={!env.supabaseConfigured}
          />
        )}
        <AppButton
          variant="secondary"
          label={t('profile.becomePriest')}
          onPress={() => router.push(session ? '/priest-apply' : { pathname: '/sign-in', params: { returnTo: '/priest-apply' } })}
        />
      </AppCard>
      <PressableScale
        accessibilityLabel={t('profile.review')}
        onPress={() => {
          reviewIntroduction();
          router.push('/welcome');
        }}
        style={styles.review}>
        <AppText variant="label" tone="brand">
          {t('profile.review')}
        </AppText>
      </PressableScale>
      <AppText variant="caption" tone="secondary">
        {t('profile.preview')}
      </AppText>
    </ScreenContainer>
  );
}

function SettingsRow({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return (
    <PressableScale accessibilityLabel={`${label}. ${value}`} onPress={onPress} style={styles.row}>
      <View style={styles.rowCopy}>
        <AppText variant="label">{label}</AppText>
        <AppText variant="caption" tone="secondary">
          {value}
        </AppText>
      </View>
      <AppIcon name="chevronRight" tone="secondary" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  list: {
    marginVertical: spacing.lg,
    gap: spacing.sm,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  identityCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  row: {
    minHeight: layout.minTouch,
    backgroundColor: colors.elevated,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...shadows.sm,
  },
  rowCopy: {
    flex: 1,
    gap: 2,
  },
  review: {
    minHeight: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
});
