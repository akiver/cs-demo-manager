import React from 'react';
import { useParams } from 'react-router';
import { Trans, useLingui } from '@lingui/react/macro';
import { Content } from 'csdm/ui/components/content';
import { Message } from 'csdm/ui/components/message';
import { useCurrentMatch } from '../use-current-match';
import { buildMatchPlayerPath } from 'csdm/ui/routes-paths';
import { Avatar } from 'csdm/ui/components/avatar';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { KillsPanel } from './kills-panel';
import { WeaponsPanel } from './weapons-panel';
import { ClutchesPanel } from './clutches-panel';
import { SpraysSection } from './sprays-section';
import { PlayerActionBar } from './player-action-bar';
import { PlayerStats } from './player-stats';

export function MatchPlayers() {
  const { t } = useLingui();
  const match = useCurrentMatch();
  const { steamId } = useParams<{ steamId: string }>();
  const player = match.players.find((player) => player.steamId === steamId);

  if (player === undefined) {
    return <Message message={<Trans>Player not found.</Trans>} />;
  }

  const kills = match.kills.filter((kill) => kill.killerSteamId === steamId);
  const deaths = match.kills.filter((kill) => kill.victimSteamId === steamId);

  return (
    <>
      <TabLinks>
        {match.players.map((player) => {
          return (
            <TabLink key={player.steamId} url={buildMatchPlayerPath(match.checksum, player.steamId)}>
              <div className="flex items-center gap-x-4">
                <Avatar avatarUrl={player.avatar} playerName={player.name} size={20} />
                <p>{player.name}</p>
              </div>
            </TabLink>
          );
        })}
      </TabLinks>
      <PlayerActionBar player={player} />
      <Content>
        <div className="flex flex-col gap-y-12">
          <PlayerStats match={match} player={player} />
          <div className="flex flex-wrap gap-8">
            <KillsPanel
              header={t`Kills`}
              kills={kills}
              demoPath={match.demoFilePath}
              tickrate={match.tickrate}
              rounds={match.rounds}
            />
            <KillsPanel
              header={t`Deaths`}
              kills={deaths}
              demoPath={match.demoFilePath}
              tickrate={match.tickrate}
              rounds={match.rounds}
            />
            <div className="flex flex-col gap-y-8">
              <WeaponsPanel match={match} player={player} kills={kills} />
              <ClutchesPanel
                clutches={match.clutches}
                demoPath={match.demoFilePath}
                game={match.game}
                playerSteamId={player.steamId}
                tickrate={match.tickrate}
              />
            </div>
          </div>
          <SpraysSection match={match} player={player} />
        </div>
      </Content>
    </>
  );
}
