import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { Trans } from '@lingui/react/macro';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import type { Clutch } from 'csdm/common/types/clutch';
import { TeamNumber } from 'csdm/common/types/counter-strike';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { Button } from 'csdm/ui/components/buttons/button';
import { EliminationIcon } from 'csdm/ui/icons/elimination-icon';
import { EliminationHeadshotIcon } from 'csdm/ui/icons/elimination-headshot-icon';
import { BombIcon } from 'csdm/ui/icons/weapons/bomb-icon';
import { DefuserIcon } from 'csdm/ui/icons/weapons/defuser-icon';
import { ShieldIcon } from 'csdm/ui/icons/shield-icon';
import { ClutchIcon } from 'csdm/ui/icons/clutch-icon';
import { getTeamColor } from 'csdm/ui/styles/get-team-color';
import { CounterTerroristIcon } from 'csdm/ui/icons/counter-terrorist-icon';
import { TerroristIcon } from 'csdm/ui/icons/terrorist-icon';
import { KillFeedEntry } from 'csdm/ui/components/kill-feed-entry';
import type { Kill } from 'csdm/common/types/kill';

const ICON_SIZE = 16;

type PlayerRound = {
  number: number;
  freezetimeEndTick: number;
  side: TeamNumber;
  hasWon: boolean;
  killCount: number;
  headshotKillCount: number;
  hasDied: boolean;
  events: Kill[]; // The kills and the death of the player in the order they happened.
  damage: number;
  isOpeningKill: boolean;
  isOpeningDeath: boolean;
  clutch: Clutch | undefined;
  hasPlantedBomb: boolean;
  hasDefusedBomb: boolean;
};

function buildPlayerRounds(match: Match, player: MatchPlayer): PlayerRound[] {
  const isTeamA = player.teamName === match.teamA.name;

  return match.rounds
    .toSorted((roundA, roundB) => roundA.number - roundB.number)
    .map((round) => {
      const roundKills = match.kills.filter((kill) => kill.roundNumber === round.number);
      const kills = roundKills.filter((kill) => kill.killerSteamId === player.steamId);
      const openingKill = roundKills.toSorted((killA, killB) => killA.tick - killB.tick)[0];
      // Only damage done to enemies counts, like the ADR.
      const damage = match.damages
        .filter((damage) => {
          return (
            damage.roundNumber === round.number &&
            damage.attackerSteamId === player.steamId &&
            damage.attackerSide !== damage.victimSide
          );
        })
        .reduce((total, damage) => total + damage.healthDamage, 0);

      return {
        number: round.number,
        freezetimeEndTick: round.freezetimeEndTick,
        side: isTeamA ? round.teamASide : round.teamBSide,
        hasWon: round.winnerTeamName === player.teamName,
        killCount: kills.length,
        headshotKillCount: kills.filter((kill) => kill.isHeadshot).length,
        hasDied: roundKills.some((kill) => kill.victimSteamId === player.steamId),
        events: roundKills
          .filter((kill) => kill.killerSteamId === player.steamId || kill.victimSteamId === player.steamId)
          .toSorted((killA, killB) => killA.tick - killB.tick),
        damage,
        isOpeningKill: openingKill?.killerSteamId === player.steamId,
        isOpeningDeath: openingKill?.victimSteamId === player.steamId,
        clutch: match.clutches.find((clutch) => {
          return clutch.roundNumber === round.number && clutch.clutcherSteamId === player.steamId;
        }),
        hasPlantedBomb: match.bombsPlanted.some((bombPlanted) => {
          return bombPlanted.roundNumber === round.number && bombPlanted.planterSteamId === player.steamId;
        }),
        hasDefusedBomb: match.bombsDefused.some((bombDefused) => {
          return bombDefused.roundNumber === round.number && bombDefused.defuserSteamId === player.steamId;
        }),
      };
    });
}

type ChipProps = {
  icon?: ReactNode;
  children: ReactNode;
};

function Chip({ icon, children }: ChipProps) {
  return (
    <div className="flex items-center gap-x-4 rounded-4 bg-gray-200 px-8 py-4">
      {icon}
      <p className="text-caption">{children}</p>
    </div>
  );
}

type RoundTooltipProps = {
  round: PlayerRound;
  tickrate: number;
};

function RoundTooltip({ round, tickrate }: RoundTooltipProps) {
  const { number, damage, clutch, killCount } = round;
  const opponentCount = clutch?.opponentCount;
  const color = getTeamColor(round.side);
  const SideIcon = round.side === TeamNumber.CT ? CounterTerroristIcon : TerroristIcon;

  return (
    <div className="flex flex-col gap-y-8 whitespace-nowrap">
      <div className="flex items-center justify-between gap-x-16">
        <p className="text-body-strong">
          <Trans>Round {number}</Trans>
        </p>
        <div className="flex items-center gap-x-4" style={{ color }}>
          <SideIcon height={ICON_SIZE} />
          <p className="text-body-strong">{round.hasWon ? <Trans>Won</Trans> : <Trans>Lost</Trans>}</p>
        </div>
      </div>
      {round.events.length > 0 && (
        <div className="flex flex-col gap-y-4">
          {round.events.map((kill) => (
            <KillFeedEntry
              key={kill.id}
              kill={kill}
              timeElapsedOption={{ tickrate, roundFreezetimeEndTick: round.freezetimeEndTick }}
            />
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-4">
        {killCount >= 2 && <Chip>{killCount >= 5 ? <Trans>Ace</Trans> : <Trans>{killCount}K</Trans>}</Chip>}
        <Chip icon={<ShieldIcon height={12} />}>
          <Trans>{damage} damage</Trans>
        </Chip>
        {round.isOpeningKill && (
          <Chip>
            <Trans>Opening kill</Trans>
          </Chip>
        )}
        {round.isOpeningDeath && (
          <Chip>
            <Trans>Opening death</Trans>
          </Chip>
        )}
        {clutch !== undefined && (
          <Chip icon={<ClutchIcon height={16} />}>
            {clutch.won ? <Trans>1v{opponentCount} won</Trans> : <Trans>1v{opponentCount} lost</Trans>}
          </Chip>
        )}
        {round.hasPlantedBomb && (
          <Chip icon={<BombIcon size={12} className="fill-red-700" />}>
            <Trans>Bomb planted</Trans>
          </Chip>
        )}
        {round.hasDefusedBomb && (
          <Chip icon={<DefuserIcon height={16} className="text-ct" />}>
            <Trans>Bomb defused</Trans>
          </Chip>
        )}
      </div>
    </div>
  );
}

type RoundColumnProps = {
  round: PlayerRound;
  killSlotCount: number;
  isSelected: boolean;
  isHalfStart: boolean;
  tickrate: number;
  onClick: () => void;
};

function RoundColumn({ round, killSlotCount, isSelected, isHalfStart, tickrate, onClick }: RoundColumnProps) {
  const color = getTeamColor(round.side);
  const regularKillCount = round.killCount - round.headshotKillCount;
  const emptySlotCount = Math.max(0, killSlotCount - round.killCount);

  return (
    <Tooltip content={<RoundTooltip round={round} tickrate={tickrate} />} placement="top" renderInPortal={true}>
      <button
        type="button"
        className={clsx(
          'flex w-32 shrink-0 cursor-pointer flex-col items-center gap-y-4 rounded-4 border pb-4',
          isSelected ? 'border-gray-900 bg-gray-200' : 'border-transparent hover:bg-gray-100',
          isHalfStart && 'ml-8',
        )}
        onClick={onClick}
      >
        <div className="h-4 w-full rounded-4" style={{ backgroundColor: color, opacity: round.hasWon ? 1 : 0.3 }} />
        <div className="flex flex-col">
          {Array.from({ length: emptySlotCount }, (_, index) => (
            <EliminationIcon key={`empty-${index}`} height={ICON_SIZE} opacity={0} />
          ))}
          {Array.from({ length: regularKillCount }, (_, index) => (
            <EliminationIcon key={`kill-${index}`} height={ICON_SIZE} color={color} />
          ))}
          {Array.from({ length: round.headshotKillCount }, (_, index) => (
            <EliminationHeadshotIcon key={`headshot-${index}`} height={ICON_SIZE} color={color} />
          ))}
        </div>
        <div className="my-4 h-px w-16 bg-gray-400" />
        <EliminationIcon height={ICON_SIZE} className="text-red-600" opacity={round.hasDied ? 1 : 0} />
        <div className="flex h-16 items-center">
          {round.hasPlantedBomb && <BombIcon size={ICON_SIZE} className="fill-red-700" />}
          {round.hasDefusedBomb && <DefuserIcon height={ICON_SIZE} className="text-ct" />}
        </div>
        <p className="text-body-strong text-gray-900">{round.number}</p>
      </button>
    </Tooltip>
  );
}

type Props = {
  match: Match;
  player: MatchPlayer;
  selectedRoundNumber: number | undefined;
  onRoundClick: (roundNumber: number | undefined) => void;
};

export function PlayerRounds({ match, player, selectedRoundNumber, onRoundClick }: Props) {
  const rounds = buildPlayerRounds(match, player);
  const opponentCount = match.players.filter(({ teamName }) => teamName !== player.teamName).length;
  // Same height for every player, unless someone killed more players than there are opponents in a round.
  const killSlotCount = Math.max(opponentCount, ...rounds.map((round) => round.killCount));

  return (
    <section className="flex flex-col gap-y-8">
      <div className="flex h-30 items-center gap-x-8">
        <h2 className="text-body-strong">
          <Trans context="Stats group">Rounds</Trans>
        </h2>
        {selectedRoundNumber !== undefined && (
          <Button
            onClick={() => {
              onRoundClick(undefined);
            }}
          >
            <Trans context="Button">Show all rounds</Trans>
          </Button>
        )}
      </div>
      <div className="flex w-fit max-w-full overflow-x-auto rounded-4 border border-gray-300 bg-gray-75 p-8">
        {rounds.map((round, index) => {
          const isSelected = round.number === selectedRoundNumber;

          return (
            <RoundColumn
              key={round.number}
              round={round}
              killSlotCount={killSlotCount}
              isSelected={isSelected}
              isHalfStart={index > 0 && rounds[index - 1].side !== round.side}
              tickrate={match.tickrate}
              onClick={() => {
                onRoundClick(isSelected ? undefined : round.number);
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
