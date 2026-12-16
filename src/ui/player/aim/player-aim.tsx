import React, { useEffect, useState } from 'react';
import { Trans } from '@lingui/react/macro';
import { Status } from 'csdm/common/types/status';
import type { WeaponAverageSpray } from 'csdm/common/spray-control/average-sprays';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { Content } from 'csdm/ui/components/content';
import { Message } from 'csdm/ui/components/message';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { usePlayerProfileSettings } from 'csdm/ui/settings/use-player-profile-settings';
import { getGameName } from 'csdm/ui/shared/get-game-name';
import { useCurrentPlayerSteamId } from '../use-current-player-steam-id';
import { WeaponSprayCard } from './weapon-spray-card';

export function PlayerAim() {
  const client = useWebSocketClient();
  const steamId = useCurrentPlayerSteamId();
  const { demoSources, games, demoTypes, ranking, gameModes, tagIds, maxRounds, startDate, endDate } =
    usePlayerProfileSettings();
  const [status, setStatus] = useState<Status>(Status.Loading);
  const [averages, setAverages] = useState<WeaponAverageSpray[]>([]);

  useEffect(() => {
    const fetchSprays = async () => {
      try {
        const averages = await client.send({
          name: RendererClientMessageName.FetchPlayerSprays,
          payload: {
            steamId,
            demoSources,
            games,
            demoTypes,
            ranking,
            gameModes,
            tagIds,
            maxRounds,
            startDate,
            endDate,
          },
        });
        setAverages(averages);
        setStatus(Status.Success);
      } catch (error) {
        setStatus(Status.Error);
      }
    };

    void fetchSprays();
  }, [client, steamId, demoSources, games, demoTypes, ranking, gameModes, tagIds, maxRounds, startDate, endDate]);

  if (status === Status.Loading) {
    return <Message message={<Trans>Loading sprays…</Trans>} />;
  }

  if (status === Status.Error) {
    return <Message message={<Trans>An error occurred</Trans>} />;
  }

  if (averages.length === 0) {
    return (
      <Message
        message={<Trans>No sprays found. Demos analyzed with a previous version must be analyzed again.</Trans>}
      />
    );
  }

  const sprayGames = [...new Set(averages.map((average) => average.game))];

  return (
    <Content>
      <div className="flex flex-col gap-y-12">
        {sprayGames.map((game) => (
          <div key={game} className="flex flex-col gap-y-8">
            {sprayGames.length > 1 && <h2 className="text-subtitle">{getGameName(game)}</h2>}
            <div className="flex flex-wrap gap-12">
              {averages
                .filter((average) => average.game === game)
                .map((average) => (
                  <WeaponSprayCard key={average.weaponName} average={average} />
                ))}
            </div>
          </div>
        ))}
      </div>
    </Content>
  );
}
