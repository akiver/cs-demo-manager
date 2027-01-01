import type { DemoSource } from 'csdm/common/types/counter-strike';
import { db } from 'csdm/node/database/database';

export type MatchesSourcesFilter = {
  steamId?: string;
  teamName?: string;
};

export async function fetchMatchesSources({ steamId, teamName }: MatchesSourcesFilter): Promise<DemoSource[]> {
  let query = db
    .selectFrom('matches')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .select('demos.source')
    .distinct();

  if (steamId !== undefined) {
    query = query
      .innerJoin('players', 'players.match_checksum', 'matches.checksum')
      .where('players.steam_id', '=', steamId);
  }

  if (teamName !== undefined) {
    query = query.innerJoin('teams', 'teams.match_checksum', 'matches.checksum').where('teams.name', '=', teamName);
  }

  const rows = await query.execute();

  return rows.map((row) => row.source);
}
