import { fetchPlayerMatchDates } from 'csdm/node/database/player/fetch-player-match-dates';
import { handleError } from '../../handle-error';
import type { FetchPlayerPayload } from './fetch-player-handler';

export async function fetchPlayerMatchDatesHandler(payload: FetchPlayerPayload) {
  try {
    const dates = await fetchPlayerMatchDates(payload.steamId, payload);

    return dates;
  } catch (error) {
    handleError(error, `Error while fetching match dates of player with steamID ${payload.steamId}`);
  }
}
