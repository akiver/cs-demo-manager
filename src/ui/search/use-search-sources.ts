import { useEffect, useState } from 'react';
import type { DemoSource } from 'csdm/common/types/counter-strike';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { useMatches } from 'csdm/ui/matches/use-matches';

export function useSearchSources() {
  const client = useWebSocketClient();
  const matches = useMatches(); // used to refresh the sources when a match is analyzed
  const [sources, setSources] = useState<DemoSource[] | undefined>(undefined);

  useEffect(() => {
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
  }, [client, matches]);

  return sources;
}
