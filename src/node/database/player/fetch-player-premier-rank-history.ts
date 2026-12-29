import { CompetitiveRank } from 'csdm/common/types/counter-strike';
import { db } from 'csdm/node/database/database';
import type { MatchFilters } from '../match/apply-match-filters';
import type { PremierRankHistory } from 'csdm/common/types/charts/premier-rank-history';
import { isDemoInPeriod } from 'csdm/node/database/match/is-demo-in-period';
import { toIsoDate } from 'csdm/node/database/to-iso-date';

export async function fetchPlayerPremierRankHistory(
  steamId: string,
  { startDate, endDate }: MatchFilters,
): Promise<PremierRankHistory[]> {
  let query = db
    .selectFrom('players')
    .select(['rank as rank', 'wins_count as winCount'])
    .innerJoin('demos', 'demos.checksum', 'players.match_checksum')
    .select((eb) => toIsoDate(eb.ref('demos.date')).as('matchDate'))
    .where('steam_id', '=', steamId)
    .where('rank', '>', CompetitiveRank.GlobalElite)
    .orderBy('demos.date', 'asc');

  if (startDate && endDate) {
    query = query.where(isDemoInPeriod({ startDate, endDate }));
  }

  const history = await query.execute();

  return history;
}
