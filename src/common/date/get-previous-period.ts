import type { Period } from 'csdm/common/types/period';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

function formatTimestamp(timestamp: number) {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export function getPreviousPeriod({ startDate, endDate }: Period): Period {
  const start = Date.parse(startDate);
  const duration = Date.parse(endDate) - start + MILLISECONDS_PER_DAY;

  return {
    startDate: formatTimestamp(start - duration),
    endDate: formatTimestamp(start - MILLISECONDS_PER_DAY),
  };
}
