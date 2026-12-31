import type { ErrorCode } from 'csdm/common/error-code';
import type { PlayerProfileSettings } from 'csdm/node/settings/settings';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from '../hooks/use-web-socket-client';
import { usePlayerProfileSettings } from '../settings/use-player-profile-settings';
import { useDispatch } from '../store/use-dispatch';
import { fetchPlayerError, fetchPlayerStart, fetchPlayerSuccess } from './player-actions';
import { useCurrentPlayerSteamId } from './use-current-player-steam-id';
import type { FetchPlayerPayload } from 'csdm/server/handlers/renderer-process/player/fetch-player-handler';

export function useFetchPlayer() {
  const dispatch = useDispatch();
  const client = useWebSocketClient();
  const steamId = useCurrentPlayerSteamId();
  const {
    updateSettings,
    demoSources,
    games,
    demoTypes,
    ranking,
    gameModes,
    tagIds,
    maxRounds,
    onlyWithBannedPlayers,
    startDate,
    endDate,
    comparisonPeriod,
  } = usePlayerProfileSettings();

  return async (filters?: Partial<PlayerProfileSettings>) => {
    const requestId = window.crypto.randomUUID();
    try {
      const payload: FetchPlayerPayload = {
        steamId,
        startDate,
        endDate,
        demoSources,
        games,
        demoTypes,
        ranking,
        gameModes,
        tagIds,
        maxRounds,
        onlyWithBannedPlayers,
        comparisonPeriod,
        ...filters,
      };
      dispatch(fetchPlayerStart({ requestId }));
      await updateSettings({
        demoSources: filters?.demoSources ?? demoSources,
        games: filters?.games ?? games,
        gameModes: filters?.gameModes ?? gameModes,
        demoTypes: filters?.demoTypes ?? demoTypes,
        ranking: filters?.ranking ?? ranking,
        tagIds: filters?.tagIds ?? tagIds,
        maxRounds: filters?.maxRounds ?? maxRounds,
        onlyWithBannedPlayers: filters?.onlyWithBannedPlayers ?? onlyWithBannedPlayers,
        startDate: filters && 'startDate' in filters ? filters.startDate : startDate,
        endDate: filters && 'endDate' in filters ? filters.endDate : endDate,
        comparisonPeriod: filters && 'comparisonPeriod' in filters ? filters.comparisonPeriod : comparisonPeriod,
      });

      const player = await client.send({
        name: RendererClientMessageName.FetchPlayerStats,
        payload,
      });
      dispatch(fetchPlayerSuccess({ requestId, player }));
    } catch (error) {
      dispatch(fetchPlayerError({ requestId, errorCode: error as ErrorCode }));
    }
  };
}
