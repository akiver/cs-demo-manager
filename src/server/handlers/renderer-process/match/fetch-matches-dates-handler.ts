import { fetchMatchesDates } from 'csdm/node/database/matches/fetch-matches-dates';
import type { MatchFilters } from 'csdm/node/database/match/apply-match-filters';
import { handleError } from '../../handle-error';

export async function fetchMatchesDatesHandler(payload: MatchFilters) {
  try {
    const dates = await fetchMatchesDates(payload);

    return dates;
  } catch (error) {
    handleError(error, 'Error while fetching matches dates');
  }
}
