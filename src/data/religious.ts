/**
 * Religious data boundary for this development phase.
 *
 * These functions are the only place screens should read Panchang, festivals,
 * priest verification, or bookings. They return an explicit unavailable or
 * empty result. They must not be filled with invented timings, priests, or
 * payment confirmations.
 */

export type PanchangResult =
  | { status: 'unavailable'; reason: 'not-integrated' }
  | {
      status: 'ready';
      source: string;
      tithi: string;
      nakshatra: string;
      vara: string;
    };

export type FestivalListing = {
  id: string;
  name: string;
  /** Civil date in the selected city's timezone, YYYY-MM-DD. */
  localDate: string;
  source: string;
};

export type VerifiedPriest = {
  id: string;
  name: string;
  tradition: string;
  cityId: string;
};

export type BookingRecord = {
  id: string;
  service: string;
  startsAtUtc: string;
  status: 'requested' | 'confirmed' | 'completed' | 'cancelled';
};

export function getDailyPanchang(): PanchangResult {
  return { status: 'unavailable', reason: 'not-integrated' };
}

export function listFestivals(): readonly FestivalListing[] {
  return [];
}

export function listVerifiedPriests(): readonly VerifiedPriest[] {
  return [];
}

export function listBookings(): readonly BookingRecord[] {
  return [];
}

export function filterByName<T extends { name: string }>(items: readonly T[], query: string): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [...items];
  }
  return items.filter((item) => item.name.toLowerCase().includes(needle));
}
