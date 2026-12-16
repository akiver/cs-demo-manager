import { fetchPlayerSprays } from 'csdm/node/database/player/fetch-player-sprays';
import { handleError } from '../../handle-error';
import type { FetchPlayerPayload } from './fetch-player-handler';

export async function fetchPlayerSpraysHandler(payload: FetchPlayerPayload) {
  try {
    const sprays = await fetchPlayerSprays(payload.steamId, payload);

    return sprays;
  } catch (error) {
    handleError(error, `Error while fetching sprays of player with steamID ${payload.steamId}`);
  }
}
