import { useEffect, useState } from 'react';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { useTeamProfileSettings } from 'csdm/ui/settings/use-team-profile-settings';
import { useCurrentTeamName } from './use-current-team-name';

export function useTeamMatchDates() {
  const client = useWebSocketClient();
  const name = useCurrentTeamName();
  const { demoSources, games, demoTypes, gameModes, tagIds, maxRounds, onlyWithBannedPlayers } =
    useTeamProfileSettings();
  const [matchDates, setMatchDates] = useState<string[] | undefined>(undefined);

  useEffect(() => {
    const fetchMatchDates = async () => {
      try {
        const matchDates = await client.send({
          name: RendererClientMessageName.FetchTeamMatchDates,
          payload: {
            name,
            demoSources,
            games,
            demoTypes,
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
  }, [client, name, demoSources, games, demoTypes, gameModes, tagIds, maxRounds, onlyWithBannedPlayers]);

  return matchDates;
}
