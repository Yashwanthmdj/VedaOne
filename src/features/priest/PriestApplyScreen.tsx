import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useAuth } from '@/features/auth/AuthProvider';
import { authMessageKey } from '@/features/auth/SignInScreen';
import { PREVIEW_CITIES, type CityId, type CountryCode } from '@/data/locations';
import { TRADITIONS } from '@/data/traditions';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { AccountError, submitPriestApplication } from '@/services/accountApi';
import { colors, radius, spacing } from '@/theme';
import { priestApplicationSchema } from '@/validation/auth';

const SERVICES = ['muhurta', 'puja', 'homam', 'wedding', 'shraddha', 'astrology'] as const;
const LANGUAGES = ['en', 'te'] as const;

export function PriestApplyScreen() {
  const t = useCopy();
  const { session } = useAuth();
  const guestCity = useGuestStore((state) => state.cityId);
  const guestCountry = useGuestStore((state) => state.countryCode);
  const [fullName, setFullName] = useState('');
  const [cityId, setCityId] = useState<CityId | null>(guestCity);
  const [languages, setLanguages] = useState<('en' | 'te')[]>(['en']);
  const [traditions, setTraditions] = useState<string[]>([]);
  const [services, setServices] = useState<string[]>([]);
  const [years, setYears] = useState('0');
  const [qualifications, setQualifications] = useState('');
  const [availability, setAvailability] = useState<'online' | 'in_person' | 'both'>('online');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);

  if (!session) {
    return (
      <ScreenContainer decoration="quiet">
        <AppHeader title={t('priest.applyTitle')} />
        <AppText tone="secondary">{t('priest.needAccount')}</AppText>
        <AppButton
          label={t('profile.signIn')}
          onPress={() => router.push({ pathname: '/sign-in', params: { returnTo: '/priest-apply' } })}
        />
      </ScreenContainer>
    );
  }

  function toggle<T extends string>(list: T[], value: T, setList: (next: T[]) => void) {
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  async function submit() {
    if (pending) {
      return;
    }
    const city = PREVIEW_CITIES.find((item) => item.id === cityId);
    const parsed = priestApplicationSchema.safeParse({
      fullName,
      countryCode: (city?.countryCode ?? guestCountry) as CountryCode,
      cityId,
      languages,
      traditionSlugs: traditions,
      yearsExperience: Number(years),
      qualifications,
      services,
      availability,
      verificationConsent: consent ? true : false,
    });
    if (!parsed.success) {
      setError(t('auth.generic'));
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await submitPriestApplication(parsed.data);
      router.replace('/priest-application');
    } catch (caught) {
      setError(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
    } finally {
      setPending(false);
    }
  }

  return (
    <ScreenContainer decoration="quiet" keyboardAvoiding>
      <AppHeader title={t('priest.applyTitle')} />
      <AppText tone="secondary">{t('priest.applyBody')}</AppText>
      <AppInput label={t('priest.fullName')} value={fullName} onChangeText={setFullName} />
      <AppText variant="label">{t('profile.location')}</AppText>
      <View style={styles.wrap}>
        {PREVIEW_CITIES.map((city) => (
          <Pressable key={city.id} accessibilityRole="button" onPress={() => setCityId(city.id)} style={[styles.chip, cityId === city.id && styles.chipOn]}>
            <AppText variant="caption">{city.name.en}</AppText>
          </Pressable>
        ))}
      </View>
      <AppText variant="label">{t('priest.languages')}</AppText>
      <View style={styles.wrap}>
        {LANGUAGES.map((language) => (
          <Pressable key={language} accessibilityRole="button" onPress={() => toggle(languages, language, setLanguages)} style={[styles.chip, languages.includes(language) && styles.chipOn]}>
            <AppText variant="caption">{language === 'te' ? t('language.te') : t('language.en')}</AppText>
          </Pressable>
        ))}
      </View>
      <AppText variant="label">{t('priest.traditions')}</AppText>
      <View style={styles.wrap}>
        {TRADITIONS.filter((item) => item.id !== 'prefer-not-to-say').map((tradition) => (
          <Pressable
            key={tradition.id}
            accessibilityRole="button"
            onPress={() => toggle(traditions, tradition.id, setTraditions)}
            style={[styles.chip, traditions.includes(tradition.id) && styles.chipOn]}>
            <AppText variant="caption">{t(tradition.labelKey)}</AppText>
          </Pressable>
        ))}
      </View>
      <AppText variant="label">{t('priest.services')}</AppText>
      <View style={styles.wrap}>
        {SERVICES.map((service) => (
          <Pressable key={service} accessibilityRole="button" onPress={() => toggle(services, service, setServices)} style={[styles.chip, services.includes(service) && styles.chipOn]}>
            <AppText variant="caption">{service}</AppText>
          </Pressable>
        ))}
      </View>
      <AppText variant="label">{t('priest.availability')}</AppText>
      <View style={styles.wrap}>
        {(['online', 'in_person', 'both'] as const).map((value) => (
          <Pressable key={value} accessibilityRole="button" onPress={() => setAvailability(value)} style={[styles.chip, availability === value && styles.chipOn]}>
            <AppText variant="caption">{t(`priest.${value === 'in_person' ? 'inPerson' : value}`)}</AppText>
          </Pressable>
        ))}
      </View>
      <AppInput label={t('priest.experience')} value={years} onChangeText={setYears} keyboardType="number-pad" />
      <AppInput label={t('priest.qualifications')} value={qualifications} onChangeText={setQualifications} multiline />
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: consent }} onPress={() => setConsent((current) => !current)} style={styles.consent}>
        <View style={[styles.box, consent && styles.boxOn]} />
        <AppText variant="caption" style={styles.consentCopy}>
          {t('priest.consent')}
        </AppText>
      </Pressable>
      {error ? <AppText tone="error">{error}</AppText> : null}
      <AppText variant="caption" tone="muted">
        {t('priest.notPublished')}
      </AppText>
      <AppButton label={pending ? t('common.loading') : t('priest.submit')} disabled={pending} onPress={() => void submit()} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: {
    borderColor: colors.primary,
    backgroundColor: colors.elevated,
  },
  consent: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    minHeight: 44,
  },
  consentCopy: {
    flex: 1,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  boxOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
