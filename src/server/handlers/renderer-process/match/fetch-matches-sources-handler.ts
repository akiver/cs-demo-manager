import { fetchMatchesSources, type MatchesSourcesFilter } from 'csdm/node/database/matches/fetch-matches-sources';
import { handleError } from '../../handle-error';

export async function fetchMatchesSourcesHandler(payload: MatchesSourcesFilter) {
  try {
    const sources = await fetchMatchesSources(payload);

    return sources;
  } catch (error) {
    handleError(error, 'Error while fetching matches sources');
  }
}
