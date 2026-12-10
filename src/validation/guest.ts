import { z } from 'zod';

import { getCity, type CityId, type CountryCode, type Language } from '@/data/locations';
import { TRADITION_IDS, type TraditionId } from '@/data/traditions';

const cityIdSchema = z.enum(['dallas', 'new-york', 'london', 'toronto', 'sydney', 'hyderabad']);
const countryCodeSchema = z.enum(['US', 'GB', 'CA', 'AU', 'IN']);
const traditionIdSchema = z.enum(TRADITION_IDS);

export const notificationPrefsSchema = z.object({
  festivals: z.boolean(),
  bookings: z.boolean(),
  reminders: z.boolean(),
});

export const guestPersistedSchema = z.object({
  welcomeSeen: z.boolean(),
  onboardingComplete: z.boolean(),
  countryCode: countryCodeSchema.nullable(),
  cityId: cityIdSchema.nullable(),
  language: z.enum(['en', 'te']),
  traditionIds: z.array(traditionIdSchema),
  notificationPrefs: notificationPrefsSchema,
  muhurtaNote: z.string().max(280),
});

export type GuestPersisted = {
  welcomeSeen: boolean;
  onboardingComplete: boolean;
  countryCode: CountryCode | null;
  cityId: CityId | null;
  language: Language;
  traditionIds: TraditionId[];
  notificationPrefs: z.infer<typeof notificationPrefsSchema>;
  muhurtaNote: string;
};

export type NotificationPrefKey = keyof GuestPersisted['notificationPrefs'];

export function parseGuestPersisted(input: unknown): GuestPersisted | null {
  const parsed = guestPersistedSchema.safeParse(input);
  if (!parsed.success) {
    return null;
  }
  if (parsed.data.cityId) {
    const city = getCity(parsed.data.cityId);
    if (!city || city.countryCode !== parsed.data.countryCode) {
      return null;
    }
  }
  return parsed.data;
}

export type IntroState = {
  welcomeSeen: boolean;
  onboardingComplete: boolean;
  cityId: string | null;
};

export type AppRoute = '/welcome' | '/onboarding' | '/preferences' | '/home';

export function nextRoute(state: IntroState): AppRoute {
  if (!state.welcomeSeen) {
    return '/welcome';
  }
  if (!state.onboardingComplete) {
    return '/onboarding';
  }
  if (!state.cityId) {
    return '/preferences';
  }
  return '/home';
}
