import { nextRoute, parseGuestPersisted } from '@/validation/guest';

const valid = {
  welcomeSeen: true,
  onboardingComplete: true,
  countryCode: 'US',
  cityId: 'dallas',
  language: 'en',
  traditionIds: ['telugu-smarta'],
  notificationPrefs: { festivals: false, bookings: true, reminders: false },
  muhurtaNote: 'family note',
};

describe('guest validation', () => {
  test('accepts a consistent preview location', () => {
    expect(parseGuestPersisted(valid)?.cityId).toBe('dallas');
  });

  test('rejects a city that does not belong to the selected country', () => {
    expect(parseGuestPersisted({ ...valid, countryCode: 'GB', cityId: 'dallas' })).toBeNull();
  });

  test('rejects unknown cities and oversized notes', () => {
    expect(parseGuestPersisted({ ...valid, cityId: 'paris' })).toBeNull();
    expect(parseGuestPersisted({ ...valid, muhurtaNote: 'x'.repeat(281) })).toBeNull();
  });

  test('routes the guest through welcome, onboarding, preferences, then home', () => {
    expect(nextRoute({ welcomeSeen: false, onboardingComplete: false, cityId: null })).toBe('/welcome');
    expect(nextRoute({ welcomeSeen: true, onboardingComplete: false, cityId: null })).toBe('/onboarding');
    expect(nextRoute({ welcomeSeen: true, onboardingComplete: true, cityId: null })).toBe('/preferences');
    expect(nextRoute({ welcomeSeen: true, onboardingComplete: true, cityId: 'london' })).toBe('/home');
  });
});
