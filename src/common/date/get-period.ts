import type { Period } from 'csdm/common/types/period';

export function getPeriod(startDate: string | undefined, endDate: string | undefined): Period | undefined {
  return startDate !== undefined && endDate !== undefined ? { startDate, endDate } : undefined;
}
