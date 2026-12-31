import { useEffect, useState } from 'react';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { usePlayerProfileSettings } from 'csdm/ui/settings/use-player-profile-settings';
import { useCurrentPlayerSteamId } from './use-current-player-steam-id';

export function usePlayerMatchDates() {
  const client = useWebSocketClient();
  const steamId = useCurrentPlayerSteamId();
  const { demoSources, games, demoTypes, ranking, gameModes, tagIds, maxRounds, onlyWithBannedPlayers } =
    usePlayerProfileSettings();
  const [matchDates, setMatchDates] = useState<string[] | undefined>(undefined);

  useEffect(() => {
    const fetchMatchDates = async () => {
      try {
        const matchDates = await client.send({
          name: RendererClientMessageName.FetchPlayerMatchDates,
          payload: {
            steamId,
            demoSources,
            games,
            demoTypes,
            ranking,
            gameModes,
            tagIds,
            maxRounds,
            onlyWithBannedPlayers,
            startDate: undefined,
            endDate: undefined,
          },
        });
        setMatchDates(matchDates);
      } catch (error) {
        // The periods can still be selected without the dates.
        setMatchDates(undefined);
      }
    };

    void fetchMatchDates();
  }, [client, steamId, demoSources, games, demoTypes, ranking, gameModes, tagIds, maxRounds, onlyWithBannedPlayers]);

  return matchDates;
}
