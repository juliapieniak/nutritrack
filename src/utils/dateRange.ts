const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

/** True for a real calendar date in YYYY-MM-DD format (e.g. rejects 2026-02-30). */
export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const ms = toUtcMs(value);
  return !Number.isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === value;
}

/** Number of days in an inclusive range, e.g. 2026-12-01..2026-12-07 → 7. */
export function countDaysInRange(from: string, to: string): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS) + 1;
}

/** Every date in an inclusive range, in YYYY-MM-DD format. Empty when `to` is before `from`. */
export function listDates(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let ms = toUtcMs(from); ms <= toUtcMs(to); ms += DAY_MS) {
    dates.push(new Date(ms).toISOString().slice(0, 10));
  }
  return dates;
}

/** True when the browser-supplied time zone is a valid IANA name, e.g. "Europe/Warsaw". */
export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Today's date (YYYY-MM-DD) and weekday as seen in the given time zone. */
export function todayInTimeZone(timeZone: string, now: Date = new Date()) {
  return {
    date: now.toLocaleDateString('en-CA', { timeZone }),
    weekday: now.toLocaleDateString('en-US', { timeZone, weekday: 'long' }),
  };
}
