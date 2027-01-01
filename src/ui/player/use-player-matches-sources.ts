import { useEffect, useState } from 'react';
import type { DemoSource } from 'csdm/common/types/counter-strike';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { useCurrentPlayerSteamId } from './use-current-player-steam-id';
import { usePlayerState } from './use-player-state';

export function usePlayerMatchesSources() {
  const client = useWebSocketClient();
  const steamId = useCurrentPlayerSteamId();
  const { player } = usePlayerState();
  const [sources, setSources] = useState<DemoSource[] | undefined>(undefined);

  useEffect(() => {
    const fetchSources = async () => {
      try {
        const sources = await client.send({
          name: RendererClientMessageName.FetchMatchesSources,
          payload: { steamId },
        });
        setSources(sources);
      } catch (error) {
        setSources(undefined);
      }
    };

    void fetchSources();
  }, [client, steamId, player]);

  return sources;
}
