import React, { useEffect, useState } from 'react';
import { Trans } from '@lingui/react/macro';
import { Status } from 'csdm/common/types/status';
import type { WeaponAverageSpray } from 'csdm/common/spray-control/average-sprays';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { Content } from 'csdm/ui/components/content';
import { LoadingMessage } from 'csdm/ui/components/loading-message';
import { Message } from 'csdm/ui/components/message';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { usePlayerProfileSettings } from 'csdm/ui/settings/use-player-profile-settings';
import { getGameName } from 'csdm/ui/shared/get-game-name';
import { ComparisonCaption } from '../comparison-caption';
import { useCurrentPlayerSteamId } from '../use-current-player-steam-id';
import { usePlayer } from '../use-player';
import { WeaponSprayCard } from './weapon-spray-card';

// With fewer sprays, the pull down changes so much by chance that its color could be the wrong one.
const MIN_SPRAY_COUNT_FOR_COLOR = 20;

export function PlayerAim() {
  const client = useWebSocketClient();
  const steamId = useCurrentPlayerSteamId();
  const {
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
  } = usePlayerProfileSettings();
  const [status, setStatus] = useState<Status>(Status.Loading);
  const [averages, setAverages] = useState<WeaponAverageSpray[]>([]);
  const [previousAverages, setPreviousAverages] = useState<WeaponAverageSpray[]>([]);
  const { previousPeriod } = usePlayer();
  const isCompared = previousPeriod?.player !== undefined;

  useEffect(() => {
    const fetchPeriodSprays = (startDate: string | undefined, endDate: string | undefined) => {
      return client.send({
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
          onlyWithBannedPlayers,
          startDate,
          endDate,
        },
      });
    };

    const fetchSprays = async () => {
      try {
        const [averages, previousAverages] = await Promise.all([
          fetchPeriodSprays(startDate, endDate),
          previousPeriod?.player === undefined
            ? []
            : fetchPeriodSprays(previousPeriod.startDate, previousPeriod.endDate),
        ]);
        setAverages(averages);
        setPreviousAverages(previousAverages);
        setStatus(Status.Success);
      } catch (error) {
        setStatus(Status.Error);
      }
    };

    void fetchSprays();
  }, [
    client,
    steamId,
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
    previousPeriod,
  ]);

  if (status === Status.Loading) {
    return <LoadingMessage message={<Trans>Loading sprays…</Trans>} />;
  }

  if (status === Status.Error) {
    return <Message message={<Trans>An error occurred</Trans>} />;
  }

  if (averages.length === 0) {
    return <Message message={<Trans>Not enough long sprays found.</Trans>} />;
  }

  const sprayGames = [...new Set(averages.map((average) => average.game))];

  return (
    <Content>
      <div className="flex flex-col gap-y-12">
        <ComparisonCaption />
        {sprayGames.map((game) => (
          <div key={game} className="flex flex-col gap-y-8">
            {sprayGames.length > 1 && <h2 className="text-subtitle">{getGameName(game)}</h2>}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-12">
              {averages
                .filter((average) => average.game === game)
                .map((average) => (
                  <WeaponSprayCard
                    key={average.weaponName}
                    average={average}
                    isPullDownNeutral={average.sprayCount < MIN_SPRAY_COUNT_FOR_COLOR}
                    isCompared={isCompared}
                    previousAverage={previousAverages.find(({ game, weaponName }) => {
                      return game === average.game && weaponName === average.weaponName;
                    })}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </Content>
  );
}
