import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/icons/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { GentlePulse, PressableScale, Reveal } from '@/components/ui/Motion';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ServiceIcon } from '@/components/icons/ServiceIcon';
import { HangingBell } from '@/components/spiritual/HangingBell';
import { HangingDeepam } from '@/components/spiritual/HangingDeepam';
import { getCity, localizedName } from '@/data/locations';
import { getDailyPanchang, listBookings, listFestivals, listVerifiedPriests } from '@/data/religious';
import { useAuth } from '@/features/auth/AuthProvider';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { colors, radius, shadows, spacing } from '@/theme';
import { greetingPeriod, hourInTimeZone } from '@/utils/time';

const SERVICES = [
  { href: '/muhurta', labelKey: 'home.serviceMuhurta', icon: 'muhurta', wash: colors.goldWash },
  { href: '/priests', labelKey: 'home.servicePantulu', icon: 'pantulu', wash: colors.maroonWash },
  { href: '/puja', labelKey: 'home.servicePuja', icon: 'puja', wash: colors.saffronWash },
  { href: '/astrology', labelKey: 'home.serviceAstrology', icon: 'astrology', wash: colors.leafWash },
] as const;

export function HomeScreen() {
  const t = useCopy();
  const { session } = useAuth();
  const language = useGuestStore((state) => state.language);
  const cityId = useGuestStore((state) => state.cityId);
  const city = getCity(cityId);

  if (!city) {
    return (
      <ScreenContainer decoration="quiet">
        <ErrorState
          title={t('home.locationMissingTitle')}
          body={t('home.locationMissingBody')}
          actionLabel={t('errors.chooseLocation')}
          onAction={() => router.push('/location')}
        />
      </ScreenContainer>
    );
  }

  const hour = hourInTimeZone(new Date(), city.timeZone);
  const greeting = t(`greeting.${greetingPeriod(hour)}`);
  const panchang = getDailyPanchang();
  const festivals = listFestivals();
  const priests = listVerifiedPriests();
  const bookings = listBookings();

  return (
    <ScreenContainer decoration="quiet">
      <Reveal index={0}>
        <View style={styles.header}>
          <View pointerEvents="none" style={styles.glow} />
          <HangingBell size={28} delay={0} duration={2400} style={styles.bellLeft} />
          <HangingDeepam size={30} delay={180} style={styles.lampLeft} />
          <HangingBell size={26} delay={520} duration={3100} style={styles.bellRight} />
          <HangingDeepam size={28} delay={340} style={styles.lampRight} />
          <AppText variant="display" brand center accessibilityRole="header" style={styles.wordmark}>
            {t('brand.name')}
          </AppText>
          <PressableScale
            accessibilityLabel={t('home.changeCity')}
            onPress={() => router.push('/location')}
            style={styles.city}>
            <AppText variant="label" center>
              {localizedName(city.name, language)}
            </AppText>
            <AppText variant="caption" tone="muted" center>
              {city.timeZone}
            </AppText>
          </PressableScale>
          <View style={styles.actions}>
            <AppButton
              variant="ghost"
              hideLabel
              label={t('home.notifications')}
              onPress={() => router.push('/notifications')}
              style={styles.iconButton}
              icon={
                <GentlePulse>
                  <AppIcon name="bell" tone="brand" />
                </GentlePulse>
              }
            />
            <AppButton
              variant="ghost"
              hideLabel
              label={t('home.profile')}
              onPress={() => router.push('/profile')}
              style={styles.iconButton}
              icon={<AppIcon name="person" tone="brand" />}
            />
          </View>
        </View>
      </Reveal>

      <Reveal index={1} style={styles.greeting}>
        <AppText variant="caption" tone="brand">
          {t('brand.tagline')}
        </AppText>
        <AppText variant="title">{greeting}</AppText>
        <AppText variant="body" tone="secondary">
          {session ? t('home.signedInLine') : t('home.guestLine')}
        </AppText>
      </Reveal>

      <Reveal index={2}>
        <AppCard tone="elevated">
          <View style={styles.goldRule} />
          <AppText variant="caption" tone="muted">
            {t('common.pending')}
          </AppText>
          <AppText variant="heading">{t('home.panchangTitle')}</AppText>
          {panchang.status === 'ready' ? (
            <View>
              <AppText>{panchang.tithi}</AppText>
              <AppText tone="secondary">{panchang.nakshatra}</AppText>
              <AppText tone="secondary">{panchang.vara}</AppText>
              <AppText variant="caption" tone="muted">
                {panchang.source}
              </AppText>
            </View>
          ) : (
            <AppText tone="secondary">{t('home.panchangPending')}</AppText>
          )}
        </AppCard>
      </Reveal>

      <Reveal index={3}>
        <SectionHeader title={t('home.servicesTitle')} />
        <View style={styles.grid}>
          {SERVICES.map((service) => (
            <PressableScale
              key={service.href}
              accessibilityLabel={t(service.labelKey)}
              onPress={() => router.push(service.href)}
              style={styles.service}>
              <View style={[styles.iconWell, { backgroundColor: service.wash }]}>
                <ServiceIcon name={service.icon} />
              </View>
              <AppText variant="label">{t(service.labelKey)}</AppText>
              <View style={styles.serviceDash} />
            </PressableScale>
          ))}
        </View>
      </Reveal>

      <Reveal index={4} style={styles.band}>
        <SectionHeader title={t('home.festivalsTitle')} />
        {festivals.length === 0 ? (
          <EmptyState title={t('home.festivalsEmptyTitle')} body={t('home.festivalsEmptyBody')} />
        ) : (
          festivals.map((festival) => (
            <AppCard key={festival.id}>
              <AppText variant="label">{festival.name}</AppText>
              <AppText variant="caption" tone="secondary">
                {festival.localDate} · {festival.source}
              </AppText>
            </AppCard>
          ))
        )}
      </Reveal>

      <Reveal index={5}>
        <SectionHeader title={t('home.priestsTitle')} />
        {priests.length === 0 ? (
          <AppCard tone="elevated">
            <AppText tone="secondary">{t('home.priestsBody')}</AppText>
            <AppButton label={t('home.priestsAction')} variant="secondary" onPress={() => router.push('/priests')} />
          </AppCard>
        ) : (
          priests.map((priest) => (
            <AppCard key={priest.id} tone="elevated">
              <AppText variant="label">{priest.name}</AppText>
              <AppText variant="caption" tone="secondary">
                {priest.tradition}
              </AppText>
            </AppCard>
          ))
        )}
      </Reveal>

      <Reveal index={6} style={styles.band}>
        <SectionHeader title={t('home.bookingsTitle')} />
        {bookings.length === 0 ? (
          <EmptyState title={t('home.bookingsEmptyTitle')} body={t('home.bookingsEmptyBody')} />
        ) : (
          bookings.map((booking) => (
            <AppCard key={booking.id}>
              <AppText variant="label">{booking.service}</AppText>
              <AppText variant="caption" tone="secondary">
                {booking.status}
              </AppText>
            </AppCard>
          ))
        )}
      </Reveal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.lg,
    paddingHorizontal: 72,
    minHeight: 148,
  },
  glow: {
    position: 'absolute',
    top: -24,
    width: 220,
    height: 140,
    borderRadius: 110,
    backgroundColor: colors.glow,
  },
  wordmark: {
    letterSpacing: 0.3,
  },
  bellLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bellRight: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  lampLeft: {
    position: 'absolute',
    top: 18,
    left: 34,
  },
  lampRight: {
    position: 'absolute',
    top: 20,
    right: 34,
  },
  city: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconButton: {
    backgroundColor: colors.elevated,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadows.sm,
  },
  greeting: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },
  goldRule: {
    width: 36,
    height: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.accentGold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  service: {
    width: '47%',
    flexGrow: 1,
    minHeight: 128,
    backgroundColor: colors.elevated,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    justifyContent: 'space-between',
    gap: spacing.sm,
    ...shadows.sm,
  },
  iconWell: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceDash: {
    width: 28,
    height: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.accentGold,
  },
  band: {
    backgroundColor: colors.surfaceSecondary,
    marginHorizontal: -spacing.lg,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
