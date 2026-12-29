import { sql, type Expression } from 'kysely';

export function toIsoDate(date: Expression<Date>) {
  return sql<string>`to_char(${date} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;
}
