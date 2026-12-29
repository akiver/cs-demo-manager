import { TeamLetter } from 'csdm/common/types/counter-strike';
import type { LastMatch } from 'csdm/common/types/last-match';
import { db } from 'csdm/node/database/database';
import { applyMatchFilters, type MatchFilters } from '../match/apply-match-filters';
import { toIsoDate } from 'csdm/node/database/to-iso-date';

export async function fetchPlayerLastMatches(steamId: string, filters: MatchFilters): Promise<LastMatch[]> {
  let query = db
    .selectFrom('matches')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .innerJoin('players', 'players.match_checksum', 'matches.checksum')
    .innerJoin('teams as teamA', function (qb) {
      return qb.on('teamA.letter', '=', TeamLetter.A).onRef('teamA.match_checksum', '=', 'matches.checksum');
    })
    .innerJoin('teams as teamB', function (qb) {
      return qb.on('teamB.letter', '=', TeamLetter.B).onRef('teamB.match_checksum', '=', 'matches.checksum');
    })
    .where('players.steam_id', '=', steamId)
    .orderBy('demos.date', 'desc')
    .limit(8)
    .select([
      'matches.checksum',
      'demos.game',
      'demos.map_name as mapName',
      (eb) => toIsoDate(eb.ref('demos.date')).as('date'),
      'players.team_name as focusTeamName',
      'teamA.name as teamAName',
      'teamB.name as teamBName',
      'teamA.score as teamAScore',
      'teamB.score as teamBScore',
    ])
    .groupBy([
      'matches.checksum',
      'demos.game',
      'demos.map_name',
      'demos.date',
      'players.team_name',
      'teamA.name',
      'teamB.name',
      'teamA.score',
      'teamB.score',
    ]);

  query = applyMatchFilters(query, filters);

  const matches: LastMatch[] = await query.execute();

  return matches;
}
