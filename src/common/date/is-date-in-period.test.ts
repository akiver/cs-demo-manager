import { describe, expect, it } from 'vite-plus/test';
import { isDateInPeriod } from './is-date-in-period';
import type { Period } from '../types/period';

describe('isDateInPeriod', () => {
  const period: Period = {
    startDate: '2026-09-10',
    endDate: '2026-09-16',
  };
  const toIsoDate = (day: number, hours: number, minutes: number) => {
    return new Date(2026, 8, day, hours, minutes).toISOString();
  };

  it('should include the whole start and end days', () => {
    expect(isDateInPeriod(toIsoDate(10, 0, 0), period)).toBe(true);
    expect(isDateInPeriod(toIsoDate(16, 23, 59), period)).toBe(true);
  });

  it('should exclude the days around the period', () => {
    expect(isDateInPeriod(toIsoDate(9, 23, 59), period)).toBe(false);
    expect(isDateInPeriod(toIsoDate(17, 0, 0), period)).toBe(false);
  });

  it('should include a period of a single day', () => {
    expect(
      isDateInPeriod(toIsoDate(10, 20, 0), {
        startDate: '2026-09-10',
        endDate: '2026-09-10',
      }),
    ).toBe(true);
  });
});
