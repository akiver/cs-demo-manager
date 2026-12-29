import { db } from 'csdm/node/database/database';
import type { Clutch } from 'csdm/common/types/clutch';
import { clutchRowToClutch } from '../clutches/clutch-row-to-clutch';
import type { TeamFilters } from './team-filters';
import { applyMatchFilters } from '../match/apply-match-filters';

export async function fetchTeamClutches({ name, ...filters }: TeamFilters): Promise<Clutch[]> {
  let query = db
    .selectFrom('clutches')
    .selectAll('clutches')
    .innerJoin('matches', 'matches.checksum', 'clutches.match_checksum')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .innerJoin('players', (join) => {
      return join
        .onRef('players.match_checksum', '=', 'clutches.match_checksum')
        .onRef('players.steam_id', '=', 'clutches.clutcher_steam_id');
    })
    .where('players.team_name', '=', name);

  query = applyMatchFilters(query, filters);

  const rows = await query.execute();
  const clutches = rows.map(clutchRowToClutch);

  return clutches;
}
