import { describe, expect, it } from 'vite-plus/test';
import { getAxisTimestamp } from './get-axis-timestamp';

describe('getAxisTimestamp', () => {
  // It's still the 31st of December 2025 in New York and already the 1st of January 2026 in Paris.
  const matchDate = '2026-01-01T04:30:00.000Z';
  const toTimestamp = (date: string) => new Date(date).getTime() / 1000;

  it('should use the day, month and year of the timezone', () => {
    expect(getAxisTimestamp(matchDate, 'day', 'America/New_York')).toBe(toTimestamp('2025-12-31T05:00:00Z'));
    expect(getAxisTimestamp(matchDate, 'month', 'America/New_York')).toBe(toTimestamp('2025-12-01T05:00:00Z'));
    expect(getAxisTimestamp(matchDate, 'year', 'America/New_York')).toBe(toTimestamp('2025-01-01T05:00:00Z'));

    expect(getAxisTimestamp(matchDate, 'day', 'Europe/Paris')).toBe(toTimestamp('2025-12-31T23:00:00Z'));
    expect(getAxisTimestamp(matchDate, 'month', 'Europe/Paris')).toBe(toTimestamp('2025-12-31T23:00:00Z'));
    expect(getAxisTimestamp(matchDate, 'year', 'Europe/Paris')).toBe(toTimestamp('2025-12-31T23:00:00Z'));
  });

  it('should use the timezone of the computer by default', () => {
    expect(getAxisTimestamp(matchDate, 'day', undefined)).toBe(new Date(matchDate).setHours(0, 0, 0, 0) / 1000);
  });

  it('should keep the date of each match', () => {
    expect(getAxisTimestamp(matchDate, 'match', 'America/New_York')).toBe(toTimestamp(matchDate));
  });
});
