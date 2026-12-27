import { fetchPlayerMapsStats } from './fetch-player-maps-stats';
import { fetchPlayerCompetitiveRankHistory } from './fetch-player-competitive-rank-history';
import { fetchPlayerChartsData } from './fetch-player-charts-data';
import { fetchPlayerLastMatches } from './fetch-player-last-matches';
import type { PlayerProfile } from '../../../common/types/player-profile';
import { fetchPlayerEnemyCountPerRank } from './fetch-player-enemy-count-per-rank';
import { fetchMatchesTable } from '../matches/fetch-matches-table';
import { type MatchFilters } from '../match/apply-match-filters';
import { fetchPlayerClutches } from './fetch-player-clutches';
import { fetchPlayerPremierRankHistory } from './fetch-player-premier-rank-history';
import { fetchPlayersTagIds } from '../tags/fetch-players-tag-ids';
import { fetchPlayer } from './fetch-player';
import { fetchPlayerPreviousPeriod } from './fetch-player-previous-period';
import type { Period } from 'csdm/common/types/period';

export async function fetchPlayerProfile(
  steamId: string,
  filters: MatchFilters,
  comparisonPeriod?: Period,
): Promise<PlayerProfile> {
  const [
    player,
    competitiveRankHistory,
    premierRankHistory,
    chartsData,
    enemyCountPerRank,
    lastMatches,
    matches,
    mapsStats,
    clutches,
    tagIdsPerSteamId,
    previousPeriod,
  ] = await Promise.all([
    fetchPlayer(steamId, filters),
    fetchPlayerCompetitiveRankHistory(steamId, filters),
    fetchPlayerPremierRankHistory(steamId, filters),
    fetchPlayerChartsData(steamId, filters),
    fetchPlayerEnemyCountPerRank(steamId, filters),
    fetchPlayerLastMatches(steamId, filters),
    fetchMatchesTable({ ...filters, steamId }),
    fetchPlayerMapsStats(steamId, filters),
    fetchPlayerClutches(steamId, filters),
    fetchPlayersTagIds([steamId]),
    fetchPlayerPreviousPeriod(steamId, filters, comparisonPeriod),
  ]);
  const playerProfile: PlayerProfile = {
    ...player,
    competitiveRankHistory,
    premierRankHistory,
    chartsData,
    enemyCountPerRank,
    lastMatches,
    matches,
    mapsStats,
    clutches,
    tagIds: tagIdsPerSteamId[steamId] ?? [],
    previousPeriod,
  };

  return playerProfile;
}
