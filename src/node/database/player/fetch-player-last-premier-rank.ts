import type { PremierRank } from 'csdm/common/types/counter-strike';
import { CompetitiveRank, DemoSource, Game } from 'csdm/common/types/counter-strike';
import { db } from 'csdm/node/database/database';
import type { MatchFilters } from '../match/apply-match-filters';
import { isDemoInPeriod } from 'csdm/node/database/match/is-demo-in-period';

export async function fetchPlayerLastPremierRank(steamId: string, filters?: MatchFilters): Promise<PremierRank> {
  let query = db
    .selectFrom('players')
    .select(['rank'])
    .innerJoin('demos', 'demos.checksum', 'players.match_checksum')
    .where('steam_id', '=', steamId)
    .where('demos.source', '=', DemoSource.Valve)
    .where('demos.game', '!=', Game.CSGO)
    .where('players.rank', '>', CompetitiveRank.Unknown)
    .where('players.rank', '>', CompetitiveRank.GlobalElite)
    .orderBy('demos.date', 'desc');

  if (filters && filters.startDate && filters.endDate) {
    query = query.where(isDemoInPeriod({ startDate: filters.startDate, endDate: filters.endDate }));
  }

  const row = await query.executeTakeFirst();

  return row?.rank ?? 0;
}
