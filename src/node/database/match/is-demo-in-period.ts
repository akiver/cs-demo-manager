import { sql } from 'kysely';
import type { Period } from 'csdm/common/types/period';

export function isDemoInPeriod({ startDate, endDate }: Period) {
  // "between" would stop at the beginning of the end date and ignore the matches played that day.
  return sql<boolean>`demos.date >= ${startDate}::date AND demos.date < ${endDate}::date + 1`;
}
