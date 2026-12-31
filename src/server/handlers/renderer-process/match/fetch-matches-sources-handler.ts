import { fetchMatchesSources } from 'csdm/node/database/matches/fetch-matches-sources';
import { handleError } from '../../handle-error';

export async function fetchMatchesSourcesHandler() {
  try {
    const sources = await fetchMatchesSources();

    return sources;
  } catch (error) {
    handleError(error, 'Error while fetching matches sources');
  }
}
