import React, { Fragment, useRef, type ReactNode, type Ref } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import clsx from 'clsx';
import { Trans, useLingui } from '@lingui/react/macro';
import { plural } from '@lingui/core/macro';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { isDefuseMapFromName } from 'csdm/common/counter-strike/is-defuse-map-from-name';
import { HelpTooltip } from 'csdm/ui/components/help-tooltip';
import { buildMatchPlayerLink } from 'csdm/ui/links';
import { Section } from 'csdm/ui/components/section';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';
import { useShortcutLabel } from 'csdm/ui/keyboard/use-shortcut-label';
import { SyncIcon } from 'csdm/ui/icons/sync-icon';
import { CrossIcon } from 'csdm/ui/icons/cross-icon';
import { EliminationIcon } from 'csdm/ui/icons/elimination-icon';
import { EliminationHeadshotIcon } from 'csdm/ui/icons/elimination-headshot-icon';
import { HostageRescuedIcon } from 'csdm/ui/icons/hostage-rescued-icon';
import { BombIcon } from 'csdm/ui/icons/weapons/bomb-icon';
import { DefuserIcon } from 'csdm/ui/icons/weapons/defuser-icon';
import { getTeamColor } from 'csdm/ui/styles/get-team-color';
import { useLocale } from 'csdm/ui/settings/ui/use-locale';
import { KillFeedEntry } from 'csdm/ui/components/kill-feed-entry';
import { isDamageBetweenOpponents } from 'csdm/ui/match/is-damage-between-opponents';
import { isKillBetweenOpponents } from 'csdm/ui/match/is-kill-between-opponents';
import { buildPlayerRounds, type PlayerRound } from './build-player-rounds';
import { RoundOutcome } from './round-summary';
import { RoundDetail } from './round-detail';

const ICON_SIZE = 20;
const KILL_SLOT_HEIGHT = 24;

type RoundTooltipProps = {
  round: PlayerRound;
  tickrate: number;
};

function RoundTooltip({ round, tickrate }: RoundTooltipProps) {
  const { number } = round;

  return (
    <div className="flex flex-col gap-y-8 whitespace-nowrap">
      <div className="flex items-center justify-between gap-x-16">
        <p className="text-body-strong">
          <Trans>Round {number}</Trans>
        </p>
        <RoundOutcome round={round} />
      </div>
      <div className="flex items-center gap-x-8">
        <p>
          <Trans>Damage</Trans>
        </p>
        <p className="font-semibold text-gray-900">{round.damage}</p>
      </div>
      {round.events.length > 0 && (
        <div className="flex flex-col gap-y-4">
          {round.events.map((kill) => (
            <KillFeedEntry
              key={kill.id}
              kill={kill}
              timeElapsedOption={{
                tickrate,
                roundFreezetimeEndTick: round.freezetimeEndTick,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DeathMarker() {
  return <CrossIcon height={14} className="text-red-600" />;
}

function BombPlantedMarker() {
  return <BombIcon size={16} className="fill-terro" />;
}

function BombDefusedMarker() {
  return <DefuserIcon height={16} className="text-ct" />;
}

function HostageRescuedMarker() {
  return <HostageRescuedIcon height={16} className="text-ct" />;
}

function OutcomeBar({ hasWon, color }: { hasWon: boolean; color: string }) {
  return (
    <div
      className={clsx('h-4 w-full rounded-4', !hasWon && 'bg-gray-600')}
      style={hasWon ? { backgroundColor: color } : undefined}
    />
  );
}

type LegendItemProps = {
  icon: ReactNode;
  children: ReactNode;
};

function LegendItem({ icon, children }: LegendItemProps) {
  return (
    <li className="flex items-center gap-x-4">
      <div className="flex w-16 justify-center">{icon}</div>
      <p>{children}</p>
    </li>
  );
}

function RoundsLegend({ isDefuseMap }: { isDefuseMap: boolean }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-12 gap-y-4 text-caption text-gray-700">
      <LegendItem
        icon={
          <div className="flex w-16 gap-x-px">
            <div className="h-4 grow rounded-l-4 bg-ct" />
            <div className="h-4 grow rounded-r-4 bg-terro" />
          </div>
        }
      >
        <Trans context="Rounds legend">Round won</Trans>
      </LegendItem>
      <LegendItem icon={<div className="h-4 w-16 rounded-4 bg-gray-600" />}>
        <Trans context="Rounds legend">Round lost</Trans>
      </LegendItem>
      <LegendItem icon={<EliminationIcon height={14} className="text-gray-900" />}>
        <Trans context="Rounds legend">Kill</Trans>
      </LegendItem>
      <LegendItem icon={<EliminationHeadshotIcon height={14} className="text-gray-900" />}>
        <Trans context="Rounds legend">Headshot kill</Trans>
      </LegendItem>
      <LegendItem icon={<div className="h-12 w-8 rounded-t-4 bg-gray-700" />}>
        <Trans context="Rounds legend">Damage</Trans>
      </LegendItem>
      <LegendItem icon={<DeathMarker />}>
        <Trans context="Rounds legend">Died</Trans>
      </LegendItem>
      {isDefuseMap ? (
        <>
          <LegendItem icon={<BombPlantedMarker />}>
            <Trans context="Rounds legend">Bomb planted</Trans>
          </LegendItem>
          <LegendItem icon={<BombDefusedMarker />}>
            <Trans context="Rounds legend">Bomb defused</Trans>
          </LegendItem>
        </>
      ) : (
        <LegendItem icon={<HostageRescuedMarker />}>
          <Trans context="Rounds legend">Hostage rescued</Trans>
        </LegendItem>
      )}
    </ul>
  );
}

// A screen reader would read the texts and icons of the column as "3K1v11", so the button needs its own label.
function useRoundLabel(round: PlayerRound) {
  const { t } = useLingui();
  const locale = useLocale();
  const { number, killCount, damage, clutch } = round;
  const opponentCount = clutch?.opponentCount;
  const parts = [
    round.hasWon ? t`Round ${number} won` : t`Round ${number} lost`,
    plural(killCount, { one: '# kill', other: '# kills' }),
    t`${damage} damage`,
  ];
  if (round.hasDied) {
    parts.push(t`Died`);
  }
  if (clutch !== undefined) {
    parts.push(clutch.won ? t`1v${opponentCount} clutch won` : t`1v${opponentCount} clutch lost`);
  }
  if (round.hasPlantedBomb) {
    parts.push(t`Bomb planted`);
  }
  if (round.hasDefusedBomb) {
    parts.push(t`Bomb defused`);
  }
  if (round.hasRescuedHostage) {
    parts.push(t`Hostage rescued`);
  }

  return new Intl.ListFormat(locale, { style: 'short', type: 'unit' }).format(parts);
}

type RoundColumnProps = {
  ref: Ref<HTMLButtonElement>;
  round: PlayerRound;
  killSlotCount: number;
  maxDamage: number;
  isSelected: boolean;
  tickrate: number;
  onClick: () => void;
};

function RoundColumn({ ref, round, killSlotCount, maxDamage, isSelected, tickrate, onClick }: RoundColumnProps) {
  const color = getTeamColor(round.side);
  const { killCount, clutch } = round;
  const opponentCount = clutch?.opponentCount;
  const regularKillCount = killCount - round.headshotKillCount;
  const label = useRoundLabel(round);

  return (
    <Tooltip content={<RoundTooltip round={round} tickrate={tickrate} />} placement="top" renderInPortal={true}>
      <button
        ref={ref}
        type="button"
        className={clsx(
          'flex w-40 shrink-0 cursor-pointer flex-col items-center gap-y-4 rounded-4 border pt-px pb-4 focus-visible:outline-2',
          isSelected ? 'border-gray-900 bg-gray-200' : 'border-transparent hover:bg-gray-100',
        )}
        aria-label={label}
        aria-pressed={isSelected}
        onClick={onClick}
      >
        <OutcomeBar hasWon={round.hasWon} color={color} />
        <div className="flex h-32 flex-col items-center justify-end text-caption font-semibold whitespace-nowrap">
          {killCount >= 3 && (
            <p className="text-gray-900">
              <Trans>{killCount}K</Trans>
            </p>
          )}
          {clutch !== undefined && (
            <p className={clutch.won ? 'text-gray-900' : 'text-gray-700 line-through'}>
              <Trans context="Clutch situation">1v{opponentCount}</Trans>
            </p>
          )}
        </div>
        <div className="flex items-end justify-center gap-x-4" style={{ height: killSlotCount * KILL_SLOT_HEIGHT }}>
          <div className="flex w-20 flex-col items-center">
            {Array.from({ length: regularKillCount }, (_, index) => {
              return (
                <div key={`kill-${index}`} className="flex h-24 items-center">
                  <EliminationIcon height={ICON_SIZE} color={color} />
                </div>
              );
            })}
            {Array.from({ length: round.headshotKillCount }, (_, index) => {
              return (
                <div key={`headshot-${index}`} className="flex h-24 items-center">
                  <EliminationHeadshotIcon height={ICON_SIZE} color={color} />
                </div>
              );
            })}
          </div>
          <div
            className={clsx('w-8 rounded-t-4 opacity-50', round.damage > 0 && 'min-h-4')}
            style={{ backgroundColor: color, height: `${(round.damage / maxDamage) * 100}%` }}
          />
        </div>
        <div className="flex h-20 items-center gap-x-4">
          {round.hasDied && <DeathMarker />}
          {round.hasPlantedBomb && <BombPlantedMarker />}
          {round.hasDefusedBomb && <BombDefusedMarker />}
          {round.hasRescuedHostage && <HostageRescuedMarker />}
        </div>
        <p className="text-body-strong text-gray-900">{round.number}</p>
      </button>
    </Tooltip>
  );
}

type Props = {
  match: Match;
  player: MatchPlayer;
};

function getKillSlotCount(match: Match) {
  const killCounts = new Map<string, number>();
  for (const kill of match.kills.filter(isKillBetweenOpponents)) {
    const key = `${kill.roundNumber}-${kill.killerSteamId}`;
    killCounts.set(key, (killCounts.get(key) ?? 0) + 1);
  }

  return Math.max(2, ...killCounts.values());
}

function getMaxDamage(match: Match) {
  const playerSteamIds = new Set(match.players.map((player) => player.steamId));
  const damages = new Map<string, number>();
  for (const damage of match.damages) {
    if (!isDamageBetweenOpponents(damage) || !playerSteamIds.has(damage.attackerSteamId)) {
      continue;
    }
    const key = `${damage.roundNumber}-${damage.attackerSteamId}`;
    damages.set(key, (damages.get(key) ?? 0) + damage.healthDamage);
  }

  return Math.max(1, ...damages.values());
}

export function PlayerRounds({ match, player }: Props) {
  const navigate = useNavigate();
  const previousShortcut = useShortcutLabel('previousPlayerRound');
  const nextShortcut = useShortcutLabel('nextPlayerRound');
  const { round: selectedRoundNumber } = useSearch({ from: '/matches/$checksum/players/$steamId' });
  const buttonsRef = useRef(new Map<number, HTMLButtonElement>());
  const setSelectedRoundNumber = (roundNumber: number) => {
    void navigate({
      ...buildMatchPlayerLink(match.checksum, player.steamId),
      search: { round: roundNumber },
      replace: true,
      state: true,
    });
  };
  const rounds = buildPlayerRounds(match, player);
  const selectedRound = rounds.find((round) => round.number === selectedRoundNumber) ?? rounds.at(0);

  const selectSiblingRound = (event: KeyboardEvent, offset: number) => {
    if (selectedRound === undefined) {
      return;
    }

    event.preventDefault();
    const nextIndex = rounds.indexOf(selectedRound) + offset;
    const nextRound = rounds[Math.max(0, Math.min(rounds.length - 1, nextIndex))];
    setSelectedRoundNumber(nextRound.number);

    const buttons = buttonsRef.current;
    const isRoundFocused = [...buttons.values()].some((button) => button === document.activeElement);
    if (isRoundFocused) {
      buttons.get(nextRound.number)?.focus();
    }
  };

  useKeyboardShortcut('previousPlayerRound', (event) => selectSiblingRound(event, -1), { ignoreEditableTargets: true });
  useKeyboardShortcut('nextPlayerRound', (event) => selectSiblingRound(event, 1), { ignoreEditableTargets: true });

  const killSlotCount = getKillSlotCount(match);
  const maxDamage = getMaxDamage(match);

  return (
    <Section
      title={<Trans context="Stats group">Rounds</Trans>}
      caption={
        <>
          <RoundsLegend isDefuseMap={isDefuseMapFromName(match.mapName)} />
          <HelpTooltip
            content={
              <Trans>
                Press {previousShortcut} or {nextShortcut} to select the previous or next round.
              </Trans>
            }
          />
        </>
      }
    >
      <div className="flex flex-col rounded-4 border border-gray-300 bg-gray-75">
        <div className="flex overflow-x-auto p-8">
          {rounds.map((round, index) => {
            const isSideSwitch = index > 0 && rounds[index - 1].side !== round.side;

            return (
              <Fragment key={round.number}>
                {isSideSwitch && (
                  <div className="flex shrink-0 items-center px-8">
                    <Tooltip content={<Trans context="Tooltip">Switch sides</Trans>}>
                      <SyncIcon height={16} />
                    </Tooltip>
                  </div>
                )}
                <RoundColumn
                  ref={(button) => {
                    if (button === null) {
                      return;
                    }
                    const buttons = buttonsRef.current;
                    buttons.set(round.number, button);

                    return () => {
                      buttons.delete(round.number);
                    };
                  }}
                  round={round}
                  killSlotCount={killSlotCount}
                  maxDamage={maxDamage}
                  isSelected={round === selectedRound}
                  tickrate={match.tickrate}
                  onClick={() => {
                    setSelectedRoundNumber(round.number);
                  }}
                />
              </Fragment>
            );
          })}
        </div>
        {selectedRound !== undefined && <RoundDetail match={match} player={player} round={selectedRound} />}
      </div>
    </Section>
  );
}
