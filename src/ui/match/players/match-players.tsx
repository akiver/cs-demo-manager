import React from 'react';
import { useParams } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { Content } from 'csdm/ui/components/content';
import { Message } from 'csdm/ui/components/message';
import { useCurrentMatch } from '../use-current-match';
import { SpraysSection } from './sprays-section';
import { PlayerActionBar } from './player-action-bar';
import { PlayerHeadlineStats, PlayerStats, PlayerWeapons } from './player-stats';
import { PlayerRounds } from './player-rounds';

export function MatchPlayers() {
  const match = useCurrentMatch();
  const { steamId } = useParams({ from: '/matches/$checksum/players/$steamId' });
  const player = match.players.find((player) => player.steamId === steamId);

  if (player === undefined) {
    return <Message message={<Trans>Player not found.</Trans>} />;
  }

  return (
    <>
      <PlayerActionBar match={match} player={player} />
      <Content>
        <div className="@container flex flex-col gap-y-12">
          <PlayerHeadlineStats match={match} player={player} />
          <PlayerRounds match={match} player={player} />
          <div className="grid items-start gap-12 @[1100px]:grid-cols-[auto_1fr]">
            <div className="flex min-w-0 flex-col gap-y-12">
              <PlayerWeapons match={match} player={player} />
              <PlayerStats player={player} />
            </div>
            <SpraysSection match={match} player={player} />
          </div>
        </div>
      </Content>
    </>
  );
}
