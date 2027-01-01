import { useEffect, useState } from 'react';
import type { DemoSource } from 'csdm/common/types/counter-strike';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { useCurrentTeamName } from './use-current-team-name';
import { useTeamState } from './use-team-state';

export function useTeamMatchesSources() {
  const client = useWebSocketClient();
  const teamName = useCurrentTeamName();
  const { team } = useTeamState();
  const [sources, setSources] = useState<DemoSource[] | undefined>(undefined);

  useEffect(() => {
    const fetchSources = async () => {
      try {
        const sources = await client.send({
          name: RendererClientMessageName.FetchMatchesSources,
          payload: { teamName },
        });
        setSources(sources);
      } catch (error) {
        setSources(undefined);
      }
    };

    void fetchSources();
  }, [client, teamName, team]);

  return sources;
}
