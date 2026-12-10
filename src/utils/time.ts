export type GreetingPeriod = 'morning' | 'afternoon' | 'evening';

export function hourInTimeZone(date: Date, timeZone: string): number {
  const value = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hourCycle: 'h23',
  })
    .formatToParts(date)
    .find((part) => part.type === 'hour')?.value;

  const hour = Number(value);
  if (hour === 24) {
    return 0;
  }
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('Could not read the hour in the selected timezone.');
  }
  return hour;
}

export function greetingPeriod(hour: number): GreetingPeriod {
  if (hour < 12) {
    return 'morning';
  }
  if (hour < 17) {
    return 'afternoon';
  }
  return 'evening';
}

export function formatCivilDate(year: number, month: number, day: number, locale: string): string {
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatMonthYear(year: number, month: number, locale: string): string {
  const date = new Date(Date.UTC(year, month - 1, 1, 12, 0, 0));
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function zonedYearMonth(date: Date, timeZone: string): { year: number; month: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  if (!Number.isInteger(year) || !Number.isInteger(month)) {
    throw new Error('Could not read the calendar month in the selected timezone.');
  }
  return { year, month };
}

/** Weekday of a civil date, Sunday = 0. Noon UTC stays on the same date for the preview cities. */
export function weekdayOfCivilDate(year: number, month: number, day: number, timeZone: string): number {
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(date);
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const index = map[weekday];
  if (index === undefined) {
    throw new Error('Could not read the weekday in the selected timezone.');
  }
  return index;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

export function weekdayLabels(locale: string): string[] {
  return [0, 1, 2, 3, 4, 5, 6].map((offset) =>
    new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2023, 0, 1 + offset)),
    ),
  );
}
