import { greetingPeriod, hourInTimeZone, weekdayOfCivilDate } from '@/utils/time';

describe('timezone helpers', () => {
  test('reads the civil hour in a preview timezone', () => {
    expect(hourInTimeZone(new Date('2026-01-15T15:00:00Z'), 'America/New_York')).toBe(10);
    expect(hourInTimeZone(new Date('2026-01-01T18:30:00Z'), 'Asia/Kolkata')).toBe(0);
    expect(hourInTimeZone(new Date('2026-06-15T18:00:00Z'), 'America/Chicago')).toBe(13);
  });

  test('maps hours to greeting periods', () => {
    expect(greetingPeriod(8)).toBe('morning');
    expect(greetingPeriod(12)).toBe('afternoon');
    expect(greetingPeriod(17)).toBe('evening');
  });

  test('knows that 1 January 2026 is a Thursday', () => {
    expect(weekdayOfCivilDate(2026, 1, 1, 'America/Chicago')).toBe(4);
    expect(weekdayOfCivilDate(2026, 1, 1, 'Asia/Kolkata')).toBe(4);
  });
});
