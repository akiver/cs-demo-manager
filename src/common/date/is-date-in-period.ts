import { addDays, parseISO } from 'date-fns';
import type { Period } from 'csdm/common/types/period';

export function isDateInPeriod(isoDate: string, { startDate, endDate }: Period) {
  const date = new Date(isoDate);

  return date >= parseISO(startDate) && date < addDays(parseISO(endDate), 1);
}
