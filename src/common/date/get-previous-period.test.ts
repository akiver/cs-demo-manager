import { describe, it, expect } from 'vite-plus/test';
import { getPreviousPeriod } from './get-previous-period';

describe('getPreviousPeriod', () => {
  it('should return the period of the same length that ends the day before the current one starts', () => {
    expect(getPreviousPeriod({ startDate: '2026-12-11', endDate: '2026-12-20' })).toEqual({
      startDate: '2026-12-01',
      endDate: '2026-12-10',
    });
  });

  it('should handle a change of year', () => {
    expect(getPreviousPeriod({ startDate: '2026-01-01', endDate: '2026-01-07' })).toEqual({
      startDate: '2025-12-25',
      endDate: '2025-12-31',
    });
  });

  it('should not be affected by daylight saving time', () => {
    expect(getPreviousPeriod({ startDate: '2026-04-01', endDate: '2026-04-30' })).toEqual({
      startDate: '2026-03-02',
      endDate: '2026-03-31',
    });
  });

  it('should return the previous day when the period starts and ends the same day', () => {
    expect(getPreviousPeriod({ startDate: '2026-12-11', endDate: '2026-12-11' })).toEqual({
      startDate: '2026-12-10',
      endDate: '2026-12-10',
    });
  });
});
