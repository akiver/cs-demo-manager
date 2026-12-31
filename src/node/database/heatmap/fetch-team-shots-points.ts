import type { Point } from 'csdm/common/types/point';
import type { TeamHeatmapFilter } from 'csdm/common/types/heatmap-filters';
import { db } from 'csdm/node/database/database';
import { hasBannedPlayers } from 'csdm/node/database/match/has-banned-players';
import { isDemoInPeriod } from 'csdm/node/database/match/is-demo-in-period';

export async function fetchTeamShotsPoints(filters: TeamHeatmapFilter): Promise<Point[]> {
  let query = db
    .selectFrom('shots')
    .select(['x', 'y'])
    .innerJoin('matches', 'checksum', 'match_checksum')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .where('demos.map_name', '=', filters.mapName)
    .where('player_team_name', '=', filters.teamName);

  if (filters.startDate !== undefined && filters.endDate !== undefined) {
    query = query.where(isDemoInPeriod({ startDate: filters.startDate, endDate: filters.endDate }));
  }

  if (filters.sources.length > 0) {
    query = query.where('demos.source', 'in', filters.sources);
  }

  if (filters.games.length > 0) {
    query = query.where('demos.game', 'in', filters.games);
  }

  if (filters.demoTypes.length > 0) {
    query = query.where('demos.type', 'in', filters.demoTypes);
  }

  if (filters.gameModes.length > 0) {
    query = query.where('matches.game_mode_str', 'in', filters.gameModes);
  }

  if (filters.maxRounds.length > 0) {
    query = query.where('max_rounds', 'in', filters.maxRounds);
  }

  if (filters.onlyWithBannedPlayers) {
    query = query.where(hasBannedPlayers());
  }

  if (filters.sides.length > 0) {
    query = query.where('player_side', 'in', filters.sides);
  }

  if (filters.players.length > 0) {
    query = query.where(
      'player_steam_id',
      'in',
      filters.players.map((player) => player.steamId),
    );
  }

  if (filters.tagIds.length > 0) {
    query = query
      .innerJoin('checksum_tags', 'checksum_tags.checksum', 'matches.checksum')
      .where('checksum_tags.tag_id', 'in', filters.tagIds);
  }

  const points = await query.execute();

  return points;
}
