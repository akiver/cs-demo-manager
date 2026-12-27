import { getPreviousPeriod } from 'csdm/common/date/get-previous-period';
import type { Period } from 'csdm/common/types/period';
import type { PlayerPreviousPeriod } from 'csdm/common/types/player-profile';
import { PlayerNotFound } from 'csdm/node/errors/player-not-found';
import type { MatchFilters } from '../match/apply-match-filters';
import { fetchPlayer } from './fetch-player';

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
    const player = await fetchPlayer(steamId, { ...filters, ...period });

    return { ...period, player };
  } catch (error) {
    // The player has no matches in the period.
    if (error instanceof PlayerNotFound) {
      return { ...period, player: undefined };
    }

    throw error;
  }
}
