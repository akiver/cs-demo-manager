import { getPreviousPeriod } from 'csdm/common/date/get-previous-period';
import type { Period } from 'csdm/common/types/period';
import type { PlayerPreviousPeriod } from 'csdm/common/types/player-profile';
import { PlayerNotFound } from 'csdm/node/errors/player-not-found';
import type { MatchFilters } from '../match/apply-match-filters';
import { fetchPlayer } from './fetch-player';
import { fetchPlayerMapsStats } from './fetch-player-maps-stats';

export async function fetchPlayerPreviousPeriod(
  steamId: string,
  filters: MatchFilters,
  comparisonPeriod: Period | undefined,
): Promise<PlayerPreviousPeriod | undefined> {
  const { startDate, endDate } = filters;
  if (startDate === undefined || endDate === undefined) {
    return undefined;
  }

  const period = comparisonPeriod ?? getPreviousPeriod({ startDate, endDate });

  try {
    const periodFilters = { ...filters, ...period };
    const [player, mapsStats] = await Promise.all([
      fetchPlayer(steamId, periodFilters),
      fetchPlayerMapsStats(steamId, periodFilters),
    ]);

    return { ...period, player, mapsStats };
  } catch (error) {
    // The player has no matches in the period.
    if (error instanceof PlayerNotFound) {
      return { ...period, player: undefined, mapsStats: [] };
    }

    throw error;
  }
}
