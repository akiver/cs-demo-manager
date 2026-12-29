import { type MatchFilters } from '../match/apply-match-filters';
import type { MapStats } from 'csdm/common/types/map-stats';
import { fetchPlayersMapsStats } from '../players/fetch-players-maps-stats';

export async function fetchPlayerMapsStats(steamId: string, filters?: MatchFilters): Promise<MapStats[]> {
  const mapsStats = await fetchPlayersMapsStats([steamId], filters);

  return mapsStats.toSorted((mapA, mapB) => mapB.matchCount - mapA.matchCount);
}
