import { useEffect, useState } from 'react';
import type { DemoSource } from 'csdm/common/types/counter-strike';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { useMatches } from './use-matches';
import { useMatchesLoaded } from './use-matches-loaded';

export function useMatchesSources() {
  const client = useWebSocketClient();
  const matches = useMatches();
  const areMatchesLoaded = useMatchesLoaded();
  const [sources, setSources] = useState<DemoSource[] | undefined>(undefined);

  useEffect(() => {
    if (!areMatchesLoaded) {
      return;
    }

    const fetchSources = async () => {
      try {
        const sources = await client.send({
          name: RendererClientMessageName.FetchMatchesSources,
          payload: {},
        });
        setSources(sources);
      } catch (error) {
        setSources(undefined);
      }
    };

    void fetchSources();
  }, [client, matches, areMatchesLoaded]);

  return sources;
}
