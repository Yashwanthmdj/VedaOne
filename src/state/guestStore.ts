import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CityId, CountryCode, Language } from '@/data/locations';
import { getCity } from '@/data/locations';
import type { TraditionId } from '@/data/traditions';
import {
  parseGuestPersisted,
  type GuestPersisted,
  type NotificationPrefKey,
} from '@/validation/guest';

type GuestState = GuestPersisted & {
  hydrated: boolean;
  completeWelcome: () => void;
  completeOnboarding: () => void;
  setCountry: (countryCode: CountryCode) => void;
  setCity: (cityId: CityId) => void;
  setLanguage: (language: Language) => void;
  toggleTradition: (traditionId: TraditionId) => void;
  setNotificationPref: (key: NotificationPrefKey, value: boolean) => void;
  setMuhurtaNote: (note: string) => void;
  reviewIntroduction: () => void;
  clearPrivateGuestData: () => void;
};

const initialPersisted: GuestPersisted = {
  welcomeSeen: false,
  onboardingComplete: false,
  countryCode: null,
  cityId: null,
  language: 'en',
  traditionIds: [],
  notificationPrefs: {
    festivals: false,
    bookings: false,
    reminders: false,
  },
  muhurtaNote: '',
};

export const useGuestStore = create<GuestState>()(
  persist(
    (set, get) => ({
      ...initialPersisted,
      hydrated: false,
      completeWelcome: () => set({ welcomeSeen: true }),
      completeOnboarding: () => set({ onboardingComplete: true }),
      setCountry: (countryCode) => {
        const currentCity = getCity(get().cityId);
        set({
          countryCode,
          cityId: currentCity?.countryCode === countryCode ? currentCity.id : null,
        });
      },
      setCity: (cityId) => {
        const city = getCity(cityId);
        if (!city) {
          return;
        }
        set({ cityId: city.id, countryCode: city.countryCode });
      },
      setLanguage: (language) => set({ language }),
      toggleTradition: (traditionId) => {
        const current = get().traditionIds;
        set({
          traditionIds: current.includes(traditionId)
            ? current.filter((id) => id !== traditionId)
            : [...current, traditionId],
        });
      },
      setNotificationPref: (key, value) =>
        set({ notificationPrefs: { ...get().notificationPrefs, [key]: value } }),
      setMuhurtaNote: (muhurtaNote) => set({ muhurtaNote: muhurtaNote.slice(0, 280) }),
      reviewIntroduction: () => set({ welcomeSeen: false, onboardingComplete: false }),
      clearPrivateGuestData: () =>
        set({
          traditionIds: [],
          notificationPrefs: { festivals: false, bookings: false, reminders: false },
          muhurtaNote: '',
        }),
    }),
    {
      name: 'vedaone.guest.v1',
      storage: createJSONStorage(() => AsyncStorage),
      skipHydration: true,
      partialize: (state) => ({
        welcomeSeen: state.welcomeSeen,
        onboardingComplete: state.onboardingComplete,
        countryCode: state.countryCode,
        cityId: state.cityId,
        language: state.language,
        traditionIds: state.traditionIds,
        notificationPrefs: state.notificationPrefs,
        muhurtaNote: state.muhurtaNote,
      }),
      merge: (persistedState, currentState) => {
        const parsed = parseGuestPersisted(persistedState);
        if (!parsed) {
          return currentState;
        }
        return { ...currentState, ...parsed };
      },
    },
  ),
);

export async function hydrateGuestStore(): Promise<void> {
  try {
    await useGuestStore.persist.rehydrate();
  } catch {
    // Keep defaults when local storage cannot be read.
  } finally {
    useGuestStore.setState({ hydrated: true });
  }
}
