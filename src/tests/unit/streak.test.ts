import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { calculateStreak } from '@/utils/streak';

const TODAY = '2026-05-27';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(TODAY));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('calculateStreak', () => {
  it('returns 0 for empty dates', () => {
    expect(calculateStreak([])).toBe(0);
  });

  it('returns 1 for only today', () => {
    expect(calculateStreak([TODAY])).toBe(1);
  });

  it('returns 0 when most recent date is not today', () => {
    expect(calculateStreak(['2026-05-25', '2026-05-24'])).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    expect(calculateStreak(['2026-05-27', '2026-05-26', '2026-05-25'])).toBe(3);
  });

  it('stops at first gap', () => {
    // missing 2026-05-26 — streak breaks after today
    expect(calculateStreak(['2026-05-27', '2026-05-25', '2026-05-24'])).toBe(1);
  });

  it('deduplicates dates before counting', () => {
    expect(calculateStreak([TODAY, TODAY, '2026-05-26', '2026-05-26'])).toBe(2);
  });

  it('handles unsorted input', () => {
    expect(calculateStreak(['2026-05-25', '2026-05-27', '2026-05-26'])).toBe(3);
  });
});
