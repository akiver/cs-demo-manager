import React from 'react';
import { Trans } from '@lingui/react/macro';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { KillFeedEntry } from 'csdm/ui/components/kill-feed-entry';
import { PlayDemoAtTickButton } from 'csdm/ui/match/rounds/play-demo-at-tick-button';
import type { PlayerRound } from './build-player-rounds';
import { RoundChips, RoundOutcome } from './round-summary';
import { WeaponsTable } from './weapons-table';

type SelectedRoundProps = {
  match: Match;
  player: MatchPlayer;
  round: PlayerRound;
};

function SelectedRound({ match, player, round }: SelectedRoundProps) {
  const { number, clutch } = round;

  return (
    <div className="flex flex-col gap-y-12">
      <div className="flex items-center gap-x-12">
        <p className="text-body-strong">
          <Trans>Round {number}</Trans>
        </p>
        <RoundOutcome round={round} />
        <RoundChips
          round={round}
          clutchAction={
            clutch !== undefined && (
              <PlayDemoAtTickButton
                demoPath={match.demoFilePath}
                game={match.game}
                tick={clutch.tick - match.tickrate * 5}
                size={16}
                focusSteamId={player.steamId}
                tooltip={<Trans context="Tooltip">Watch clutch</Trans>}
              />
            )
          }
        />
      </div>
      <div className="flex flex-wrap items-start gap-x-24 gap-y-12">
        <div className="flex flex-col gap-y-4">
          {round.events.length === 0 && (
            <p className="text-gray-700">
              <Trans>No kills or deaths</Trans>
            </p>
          )}
          {round.events.map((kill) => (
            <KillFeedEntry
              key={kill.id}
              kill={kill}
              timeElapsedOption={{ tickrate: match.tickrate, roundFreezetimeEndTick: round.freezetimeEndTick }}
              end={
                <PlayDemoAtTickButton
                  demoPath={match.demoFilePath}
                  game={match.game}
                  tick={kill.tick - match.tickrate * 5}
                  size={20}
                  focusSteamId={kill.killerSteamId === null ? undefined : kill.killerSteamId}
                  tooltip={<Trans context="Tooltip">Watch kill</Trans>}
                />
              }
            />
          ))}
        </div>
        <div className="border-l border-gray-300 pl-24">
          <WeaponsTable match={match} player={player} roundNumber={number} />
        </div>
      </div>
    </div>
  );
}

export function RoundDetail({ match, player, round }: SelectedRoundProps) {
  return (
    <div className="border-t border-gray-300 p-12">
      <SelectedRound match={match} player={player} round={round} />
    </div>
  );
}
