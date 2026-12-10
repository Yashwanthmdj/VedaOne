/**
 * Development-preview location directory.
 *
 * Coverage is intentionally limited to six cities. IANA timezones below are
 * maintained by hand for those cities. This is not a global city service and
 * must not be described as one. GPS is not used.
 *
 * Dallas observes Central Time (America/Chicago), not a Dallas-specific zone.
 * Hyderabad uses India's single civil timezone, Asia/Kolkata.
 */
export const PREVIEW_CITIES = [
  {
    id: 'dallas',
    countryCode: 'US',
    timeZone: 'America/Chicago',
    name: { en: 'Dallas', te: 'డల్లాస్' },
    countryName: { en: 'United States', te: 'అమెరికా' },
  },
  {
    id: 'new-york',
    countryCode: 'US',
    timeZone: 'America/New_York',
    name: { en: 'New York', te: 'న్యూయార్క్' },
    countryName: { en: 'United States', te: 'అమెరికా' },
  },
  {
    id: 'london',
    countryCode: 'GB',
    timeZone: 'Europe/London',
    name: { en: 'London', te: 'లండన్' },
    countryName: { en: 'United Kingdom', te: 'యునైటెడ్ కింగ్‌డమ్' },
  },
  {
    id: 'toronto',
    countryCode: 'CA',
    timeZone: 'America/Toronto',
    name: { en: 'Toronto', te: 'టొరంటో' },
    countryName: { en: 'Canada', te: 'కెనడా' },
  },
  {
    id: 'sydney',
    countryCode: 'AU',
    timeZone: 'Australia/Sydney',
    name: { en: 'Sydney', te: 'సిడ్నీ' },
    countryName: { en: 'Australia', te: 'ఆస్ట్రేలియా' },
  },
  {
    id: 'hyderabad',
    countryCode: 'IN',
    timeZone: 'Asia/Kolkata',
    name: { en: 'Hyderabad', te: 'హైదరాబాద్' },
    countryName: { en: 'India', te: 'భారతదేశం' },
  },
] as const;

export const LOCATION_COVERAGE = 'preview' as const;

export type PreviewCity = (typeof PREVIEW_CITIES)[number];
export type CityId = PreviewCity['id'];
export type CountryCode = PreviewCity['countryCode'];
export type Language = 'en' | 'te';

export const CITY_IDS = PREVIEW_CITIES.map((city) => city.id) as [CityId, ...CityId[]];
export const COUNTRY_CODES = ['US', 'GB', 'CA', 'AU', 'IN'] as const satisfies readonly CountryCode[];

export function getCity(cityId: string | null | undefined): PreviewCity | undefined {
  return PREVIEW_CITIES.find((city) => city.id === cityId);
}

export function listCountries(): CountryCode[] {
  return [...COUNTRY_CODES];
}

export function citiesInCountry(countryCode: CountryCode): PreviewCity[] {
  return PREVIEW_CITIES.filter((city) => city.countryCode === countryCode);
}

export function localizedName(value: { en: string; te: string }, language: Language): string {
  return value[language];
}

export function isValidIanaTimeZone(timeZone: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}
