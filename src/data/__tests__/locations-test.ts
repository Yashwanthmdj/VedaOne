import { PREVIEW_CITIES, getCity, isValidIanaTimeZone, LOCATION_COVERAGE } from '@/data/locations';

describe('preview locations', () => {
  test('covers the six documented cities and no others', () => {
    expect(LOCATION_COVERAGE).toBe('preview');
    expect(PREVIEW_CITIES.map((city) => city.id)).toEqual([
      'dallas',
      'new-york',
      'london',
      'toronto',
      'sydney',
      'hyderabad',
    ]);
  });

  test('stores a valid IANA timezone for every city', () => {
    for (const city of PREVIEW_CITIES) {
      expect(isValidIanaTimeZone(city.timeZone)).toBe(true);
    }
    expect(getCity('dallas')?.timeZone).toBe('America/Chicago');
    expect(getCity('hyderabad')?.timeZone).toBe('Asia/Kolkata');
    expect(getCity('new-york')?.timeZone).toBe('America/New_York');
  });
});
