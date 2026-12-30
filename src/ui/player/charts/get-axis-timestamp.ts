import { startOfDay, startOfMonth, startOfYear } from 'date-fns';
import { assertNever } from 'csdm/common/assert-never';
import { dateToUnixTimestamp } from 'csdm/common/date/date-to-unix-timestamp';
import { toTimezoneDate } from 'csdm/common/date/to-timezone-date';
import type { Axis } from './x-axis';

export function getAxisTimestamp(matchDate: string, axis: Axis, timezone: string | undefined) {
  const date = toTimezoneDate(new Date(matchDate), timezone);

  switch (axis) {
    case 'match':
      return dateToUnixTimestamp(date);
    case 'day':
      return dateToUnixTimestamp(startOfDay(date));
    case 'month':
      return dateToUnixTimestamp(startOfMonth(date));
    case 'year':
      return dateToUnixTimestamp(startOfYear(date));
    default:
      return assertNever(axis, `Unsupported axis: ${axis as string}`);
  }
}
