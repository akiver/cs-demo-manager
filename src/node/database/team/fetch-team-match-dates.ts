import { sql } from 'kysely';
import { db } from 'csdm/node/database/database';
import { applyMatchFilters } from '../match/apply-match-filters';
import type { TeamFilters } from './team-filters';

export async function fetchTeamMatchDates({ name, ...filters }: TeamFilters): Promise<string[]> {
  let query = db
    .selectFrom('teams')
    .innerJoin('matches', 'matches.checksum', 'teams.match_checksum')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .select(sql<string>`to_char(demos.date, 'YYYY-MM-DD')`.as('date'))
    .where('teams.name', '=', name)
    .orderBy('demos.date', 'asc');

  query = applyMatchFilters(query, filters);

  const rows = await query.execute();

  return rows.map((row) => row.date);
}
