import { sql } from 'kysely';
import { db } from 'csdm/node/database/database';
import { applyMatchFilters, type MatchFilters } from '../match/apply-match-filters';

export async function fetchMatchesDates(filters: MatchFilters): Promise<string[]> {
  let query = db
    .selectFrom('matches')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .select(sql<string>`to_char(demos.date, 'YYYY-MM-DD')`.as('date'))
    .distinct()
    .orderBy('date', 'asc');

  query = applyMatchFilters(query, filters);

  const rows = await query.execute();

  return rows.map((row) => row.date);
}
