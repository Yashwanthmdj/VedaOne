import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { citiesInCountry, listCountries, localizedName } from '@/data/locations';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { colors, layout, radius, spacing } from '@/theme';
import { useState } from 'react';

export function CountryCityPicker() {
  const t = useCopy();
  const language = useGuestStore((state) => state.language);
  const countryCode = useGuestStore((state) => state.countryCode);
  const cityId = useGuestStore((state) => state.cityId);
  const setCountry = useGuestStore((state) => state.setCountry);
  const setCity = useGuestStore((state) => state.setCity);
  const [open, setOpen] = useState(false);
  const selectedCountry = countryCode ?? 'US';
  const cities = citiesInCountry(selectedCountry);
  const selectedCity = cities.find((city) => city.id === cityId);

  return (
    <View style={styles.stack}>
      <AppText variant="label">{t('preferences.country')}</AppText>
      <View style={styles.wrap}>
        {listCountries().map((code) => {
          const sample = citiesInCountry(code)[0];
          const selected = selectedCountry === code && countryCode === code;
          return (
            <Pressable
              key={code}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={sample ? localizedName(sample.countryName, language) : code}
              onPress={() => setCountry(code)}
              style={[styles.chip, selected && styles.chipSelected]}>
              <AppText variant="label" tone={selected ? 'inverse' : 'primary'}>
                {sample ? localizedName(sample.countryName, language) : code}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="label">{t('preferences.city')}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('preferences.chooseCity')}
        onPress={() => {
          if (!countryCode) {
            setCountry(selectedCountry);
          }
          setOpen(true);
        }}
        style={styles.cityButton}>
        <AppText variant="body">{selectedCity ? localizedName(selectedCity.name, language) : t('preferences.chooseCity')}</AppText>
        {selectedCity ? (
          <AppText variant="caption" tone="secondary">
            {selectedCity.timeZone}
          </AppText>
        ) : null}
      </Pressable>
      <BottomSheet visible={open} title={t('preferences.citySheetTitle')} onClose={() => setOpen(false)}>
        <View style={styles.cityList}>
          {cities.map((city) => {
            const selected = city.id === cityId;
            return (
              <Pressable
                key={city.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  setCity(city.id);
                  setOpen(false);
                }}
                style={[styles.cityRow, selected && styles.cityRowSelected]}>
                <AppText variant="body">{localizedName(city.name, language)}</AppText>
                <AppText variant="caption" tone="secondary">
                  {city.timeZone}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.sm,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: layout.minTouch,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  cityButton: {
    minHeight: layout.minTouch,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  cityList: {
    gap: spacing.sm,
  },
  cityRow: {
    minHeight: layout.minTouch,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceSecondary,
    justifyContent: 'center',
  },
  cityRowSelected: {
    borderWidth: 1,
    borderColor: colors.accentGold,
  },
});
