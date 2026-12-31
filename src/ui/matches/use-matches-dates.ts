import { useEffect, useState } from 'react';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { useMatchesSettings } from 'csdm/ui/settings/use-matches-settings';
import { useMatches } from './use-matches';
import { useMatchesLoaded } from './use-matches-loaded';

export function useMatchesDates() {
  const client = useWebSocketClient();
  const matches = useMatches();
  const areMatchesLoaded = useMatchesLoaded();
  const { sources, games, demoTypes, ranking, gameModes, tagIds, maxRounds, onlyWithBannedPlayers } =
    useMatchesSettings();
  const [matchDates, setMatchDates] = useState<string[] | undefined>(undefined);

  useEffect(() => {
    if (!areMatchesLoaded) {
      return;
    }

    const fetchMatchDates = async () => {
      try {
        const matchDates = await client.send({
          name: RendererClientMessageName.FetchMatchesDates,
          payload: {
            demoSources: sources,
            games,
            demoTypes,
            ranking,
            gameModes,
            tagIds,
            maxRounds,
            onlyWithBannedPlayers,
            // The matches in the table are only those of the selected period, the calendar shows the other days too.
            startDate: undefined,
            endDate: undefined,
          },
        });
        setMatchDates(matchDates);
      } catch (error) {
        setMatchDates(undefined);
      }
    };

    void fetchMatchDates();
  }, [
    client,
    matches,
    areMatchesLoaded,
    sources,
    games,
    demoTypes,
    ranking,
    gameModes,
    tagIds,
    maxRounds,
    onlyWithBannedPlayers,
  ]);

  return matchDates;
}
