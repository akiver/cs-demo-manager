import { sql } from 'kysely';
import { db } from 'csdm/node/database/database';
import { TeamLetter } from 'csdm/common/types/counter-strike';
import type { LastMatch } from 'csdm/common/types/last-match';
import { applyMatchFilters } from '../match/apply-match-filters';
import type { TeamFilters } from './team-filters';
import { toIsoDate } from 'csdm/node/database/to-iso-date';

export async function fetchTeamLastMatches({ name, ...filters }: TeamFilters): Promise<LastMatch[]> {
  let query = db
    .selectFrom('matches')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .innerJoin('teams as teamA', function (qb) {
      return qb.on('teamA.letter', '=', TeamLetter.A).onRef('teamA.match_checksum', '=', 'matches.checksum');
    })
    .innerJoin('teams as teamB', function (qb) {
      return qb.on('teamB.letter', '=', TeamLetter.B).onRef('teamB.match_checksum', '=', 'matches.checksum');
    })
    .where((eb) => {
      return eb('teamA.name', '=', name).or('teamB.name', '=', name);
    })
    .orderBy('demos.date', 'desc')
    .limit(8)
    .select([
      sql<string>`${name}`.as('focusTeamName'),
      'matches.checksum',
      'demos.game',
      'demos.map_name as mapName',
      (eb) => toIsoDate(eb.ref('demos.date')).as('date'),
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
      'teamA.name',
      'teamB.name',
      'teamA.score',
      'teamB.score',
    ]);

  query = applyMatchFilters(query, filters);

  const matches: LastMatch[] = await query.execute();

  return matches;
}
