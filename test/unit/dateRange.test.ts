import { describe, expect, it } from 'vitest';
import {
  countDaysInRange,
  isValidIsoDate,
  isValidTimeZone,
  listDates,
  todayInTimeZone,
} from '@/utils/dateRange';

describe('isValidIsoDate', () => {
  it('accepts real calendar dates', () => {
    expect(isValidIsoDate('2026-12-09')).toBe(true);
    expect(isValidIsoDate('2028-02-29')).toBe(true);
  });

  it('rejects impossible dates and other formats', () => {
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('09.12.2026')).toBe(false);
    expect(isValidIsoDate('2026-12-9')).toBe(false);
  });
});

describe('countDaysInRange / listDates', () => {
  it('counts an inclusive range', () => {
    expect(countDaysInRange('2026-12-01', '2026-12-07')).toBe(7);
    expect(countDaysInRange('2026-12-09', '2026-12-09')).toBe(1);
  });

  it('crosses month and year boundaries', () => {
    expect(listDates('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
  });

  it('is not affected by DST changes', () => {
    expect(listDates('2026-10-24', '2026-10-26')).toHaveLength(3);
  });

  it('returns an empty list when to is before from', () => {
    expect(listDates('2026-12-09', '2026-12-01')).toEqual([]);
  });
});

describe('time zones', () => {
  it('validates IANA names', () => {
    expect(isValidTimeZone('Europe/Warsaw')).toBe(true);
    expect(isValidTimeZone('Not/AZone')).toBe(false);
  });

  it('computes today in the given time zone, not the server one', () => {
    const now = new Date('2026-12-09T23:30:00Z');
    expect(todayInTimeZone('UTC', now)).toEqual({ date: '2026-12-09', weekday: 'Wednesday' });
    expect(todayInTimeZone('Europe/Warsaw', now)).toEqual({
      date: '2026-12-10',
      weekday: 'Thursday',
    });
    expect(todayInTimeZone('America/New_York', now).date).toBe('2026-12-09');
  });
});
