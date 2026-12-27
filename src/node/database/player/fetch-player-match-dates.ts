import { sql } from 'kysely';
import { db } from 'csdm/node/database/database';
import { applyMatchFilters, type MatchFilters } from '../match/apply-match-filters';

export async function fetchPlayerMatchDates(steamId: string, filters: MatchFilters): Promise<string[]> {
  let query = db
    .selectFrom('players')
    .innerJoin('matches', 'matches.checksum', 'players.match_checksum')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .select(sql<string>`to_char(demos.date, 'YYYY-MM-DD')`.as('date'))
    .where('players.steam_id', '=', steamId)
    .groupBy(['matches.checksum', 'demos.date'])
    .orderBy('demos.date', 'asc');

  query = applyMatchFilters(query, filters);

  const rows = await query.execute();

  return rows.map((row) => row.date);
}
