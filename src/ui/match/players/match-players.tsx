import React, { useState } from 'react';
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
import { PlayerRounds } from './player-rounds';
import type { Kill } from 'csdm/common/types/kill';
import type { Clutch } from 'csdm/common/types/clutch';

export function MatchPlayers() {
  const { t } = useLingui();
  const match = useCurrentMatch();
  const { steamId } = useParams<{ steamId: string }>();
  const player = match.players.find((player) => player.steamId === steamId);
  // Kept when switching to another player to compare what they did in the same round.
  const [selectedRoundNumber, setSelectedRoundNumber] = useState<number>();

  if (player === undefined) {
    return <Message message={<Trans>Player not found.</Trans>} />;
  }

  const isInSelectedRound = ({ roundNumber }: Kill | Clutch) => {
    return selectedRoundNumber === undefined || roundNumber === selectedRoundNumber;
  };
  const allKills = match.kills.filter((kill) => kill.killerSteamId === steamId);
  const kills = allKills.filter(isInSelectedRound);
  const deaths = match.kills.filter((kill) => kill.victimSteamId === steamId && isInSelectedRound(kill));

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
          <PlayerRounds
            match={match}
            player={player}
            selectedRoundNumber={selectedRoundNumber}
            onRoundClick={setSelectedRoundNumber}
          />
          <div className="flex flex-wrap gap-8">
            <KillsPanel
              header={t`Kills`}
              kills={kills}
              emptyMessage={<Trans>No kills</Trans>}
              demoPath={match.demoFilePath}
              tickrate={match.tickrate}
              rounds={match.rounds}
            />
            <KillsPanel
              header={t`Deaths`}
              kills={deaths}
              emptyMessage={<Trans>No deaths</Trans>}
              demoPath={match.demoFilePath}
              tickrate={match.tickrate}
              rounds={match.rounds}
            />
            <div className="flex flex-col gap-y-8">
              <WeaponsPanel match={match} player={player} kills={allKills} />
              <ClutchesPanel
                clutches={match.clutches.filter(isInSelectedRound)}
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
