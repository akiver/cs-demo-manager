import { TZDate } from '@date-fns/tz';

export function toTimezoneDate(date: Date, timezone: string | undefined) {
  return timezone ? new TZDate(date, timezone) : date;
}
